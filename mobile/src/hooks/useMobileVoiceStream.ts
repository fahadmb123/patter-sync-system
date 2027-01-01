import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { SpeechRecognition } from '@capgo/capacitor-speech-recognition';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import {
  clearMobileLiveDraft,
  clearMobileSessionId,
  extractPairingCode,
  getMobileLiveDraft,
  getSavedMobileSessionId,
  IDLE_AUDIO_LEVELS,
  LEVEL_BAR_COUNT,
  saveMobileLiveDraft,
  saveMobileSessionId,
  subscribeAuthResume,
} from '../lib/bridge';
import type { MobileTranscript } from '../lib/mockData';
import {
  createRelaySocket,
  emitTranscriptSave,
  emitTranscriptUpdate,
  emitVoiceStatus,
  joinRelaySession,
  leaveRelaySession,
  SOCKET_EVENTS,
  type DeviceConnectionBroadcast,
} from '../services/socketClient';
import {
  createSavedTranscript,
  parseSavedTranscriptPayload,
  type SavedTranscript,
} from '../storage/transcriptDb';
import { useTransientState } from './useTransientState';

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
}

interface BrowserSpeechRecognitionResult {
  isFinal: boolean;
  0: BrowserSpeechRecognitionAlternative;
}

interface BrowserSpeechRecognitionResultList {
  length: number;
  [index: number]: BrowserSpeechRecognitionResult;
}

interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: BrowserSpeechRecognitionResultList;
}

interface BrowserSpeechRecognitionErrorEvent {
  error: string;
}

interface BrowserSpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type BrowserSpeechRecognitionCtor = new () => BrowserSpeechRecognitionInstance;

declare global {
  interface Window {
    SpeechRecognition?: BrowserSpeechRecognitionCtor;
    webkitSpeechRecognition?: BrowserSpeechRecognitionCtor;
  }
}

export interface UseMobileVoiceStreamOptions {
  enabled: boolean;
  onTranscriptSaved?: (entry: SavedTranscript) => Promise<void> | void;
}

export type PairResult =
  | { ok: true; sessionId: string }
  | { ok: false; error: string };

const MALAYALAM_LOCALES = ['ml-IN', 'ml'] as const;
const RESTART_DELAY_MS = 180;
const SILENCE_RESTART_DELAY_MS = 320;
const BUSY_RETRY_DELAY_MS = 350;
const STOP_FLUSH_TIMEOUT_MS = 450;
const SUPPORTED_LANG_PROBE_TIMEOUT_MS = 800;
const RAPID_EMPTY_CYCLE_MS = 250;
const MAX_CONSECUTIVE_FAST_FAILURES = 4;
const MAX_BUSY_RETRIES = 6;
const SILENCE_ERROR_CODES = new Set(['NO_MATCH', 'SPEECH_TIMEOUT']);
const NETWORK_ERROR_CODES = new Set(['NETWORK', 'NETWORK_TIMEOUT']);
const LOCALE_ERROR_CODES = new Set(['UNSUPPORTED_LOCALE', 'UNKNOWN_12', 'UNKNOWN_13']);
const FATAL_ERROR_CODES = new Set(['INSUFFICIENT_PERMISSIONS', 'NOT_AVAILABLE']);

function extractAccumulatedDelta(
  previousAccumulated: string,
  nextAccumulated: string,
  fallbackMatch: string,
): string {
  const prev = previousAccumulated.replace(/\s+/g, ' ').trim();
  const next = nextAccumulated.replace(/\s+/g, ' ').trim();
  if (!next) return fallbackMatch.trim();
  if (!prev) return next;
  if (next === prev || prev.startsWith(`${next} `)) return '';
  if (next.startsWith(prev)) {
    return next.slice(prev.length).trim();
  }

  const prevWords = prev.split(' ');
  const nextWords = next.split(' ');
  let commonWords = 0;
  while (
    commonWords < prevWords.length &&
    commonWords < nextWords.length &&
    prevWords[commonWords] === nextWords[commonWords]
  ) {
    commonWords += 1;
  }
  if (commonWords > 0) {
    return nextWords.slice(commonWords).join(' ').trim();
  }

  return fallbackMatch.trim() || next;
}

async function resolvePreferredMalayalamLocale(): Promise<(typeof MALAYALAM_LOCALES)[number]> {
  try {
    const result = await Promise.race([
      SpeechRecognition.getSupportedLanguages(),
      new Promise<null>((resolve) => {
        window.setTimeout(() => resolve(null), SUPPORTED_LANG_PROBE_TIMEOUT_MS);
      }),
    ]);
    if (!result || !Array.isArray(result.languages)) {
      return MALAYALAM_LOCALES[0];
    }
    const normalized = result.languages.map((lang) => lang.replace('_', '-').toLowerCase());
    console.info('[VoiceStream] Supported speech languages check:', {
      total: normalized.length,
      malayalamMatches: normalized.filter((lang) => lang === 'ml' || lang.startsWith('ml-')),
    });
    if (normalized.includes('ml-in')) return 'ml-IN';
    if (normalized.includes('ml')) return 'ml';
  } catch (error) {
    console.warn('[VoiceStream] Could not query supported speech languages:', error);
  }
  return MALAYALAM_LOCALES[0];
}

function mapLevelToBars(normalizedLevel: number): number[] {
  const clamped = Math.max(0.18, Math.min(1, normalizedLevel));
  const now = Date.now();
  return Array.from({ length: LEVEL_BAR_COUNT }, (_, idx) => {
    const centerDist = Math.abs(idx - (LEVEL_BAR_COUNT - 1) / 2) / (LEVEL_BAR_COUNT / 2);
    const envelope = Math.max(0.35, 1 - centerDist * 0.52);
    const ripple = Math.sin(now / 110 + idx * 0.65) * 0.14 + 0.86;
    return Math.max(0.18, Math.min(1, clamped * envelope * ripple + 0.12));
  });
}

function getBrowserSpeechRecognitionCtor(): BrowserSpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
}

function formatErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return fallback;
}

function getHydratedMobileDraft(): {
  committedText: string;
  sessionTitle: string;
  meta: { id: string; createdAt: number } | null;
} {
  const draft = getMobileLiveDraft();
  const committedText = [draft.committedText.trim(), draft.interimText.trim()]
    .filter(Boolean)
    .join(' ');
  const sessionTitle = typeof draft.title === 'string' ? draft.title : '';
  const meta =
    draft.id && draft.createdAt
      ? { id: draft.id, createdAt: draft.createdAt }
      : null;
  return { committedText, sessionTitle, meta };
}

export function useMobileVoiceStream({
  enabled,
  onTranscriptSaved,
}: UseMobileVoiceStreamOptions) {
  const initialDraftRef = useRef<{
    committedText: string;
    sessionTitle: string;
    meta: { id: string; createdAt: number } | null;
  } | null>(null);
  if (initialDraftRef.current === null) {
    initialDraftRef.current = getHydratedMobileDraft();
  }

  const [pairedSessionId, setPairedSessionId] = useState<string>(
    () => getSavedMobileSessionId() ?? '',
  );
  const [isSessionJoined, setIsSessionJoined] = useState(false);
  const [isLaptopConnected, setIsLaptopConnected] = useState(false);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [pairingError, setPairingError] = useState<string | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [speechAvailable, setSpeechAvailable] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [liveInterimText, setLiveInterimText] = useState('');
  const [draftCommittedText, setDraftCommittedText] = useState(
    () => initialDraftRef.current!.committedText,
  );
  const [sessionTitle, setSessionTitle] = useState(() => initialDraftRef.current!.sessionTitle);
  const [lastRecognizedText, setLastRecognizedText] = useState('');
  const [sentBadge, setSentBadge] = useState(false);
  const { value: savedBadge, trigger: triggerSavedBadge } = useTransientState<boolean>(1500);

  const socketRef = useRef<Socket | null>(null);
  const levelListenersRef = useRef<Set<(levels: readonly number[]) => void>>(new Set());
  const pairedSessionIdRef = useRef(pairedSessionId);
  const isSessionJoinedRef = useRef(isSessionJoined);
  const enabledRef = useRef(enabled);
  const micActiveRef = useRef(false);
  const sessionSeqRef = useRef(0);
  const stoppingFlushSeqRef = useRef(0);
  const stopFlushResolverRef = useRef<(() => void) | null>(null);
  const fatalErrorRef = useRef(false);
  const useOnDeviceRef = useRef(false);
  const onDeviceDisabledRef = useRef(false);
  const readyForNextSessionRef = useRef(true);
  const nativeAccumulatedRef = useRef('');
  const activeLocaleIndexRef = useRef(0);
  const cycleStartedAtRef = useRef(0);
  const receivedSpeechInCycleRef = useRef(false);
  const consecutiveFastFailuresRef = useRef(0);
  const busyRetriesRef = useRef(0);
  const lastErrorCodeRef = useRef<string | null>(null);
  const currentPartialRef = useRef('');
  const draftCommittedRef = useRef(draftCommittedText);
  const sessionTitleRef = useRef(sessionTitle);
  const activeSessionMetaRef = useRef<{ id: string; createdAt: number } | null>(
    initialDraftRef.current.meta,
  );
  const restartTimerRef = useRef<number | null>(null);
  const meterTimerRef = useRef<number | null>(null);
  const nativeListenersRef = useRef<PluginListenerHandle[]>([]);
  const webRecognitionRef = useRef<BrowserSpeechRecognitionInstance | null>(null);
  const onTranscriptSavedRef = useRef(onTranscriptSaved);

  useEffect(() => {
    pairedSessionIdRef.current = pairedSessionId;
    isSessionJoinedRef.current = isSessionJoined;
    enabledRef.current = enabled;
    draftCommittedRef.current = draftCommittedText;
    sessionTitleRef.current = sessionTitle;
    onTranscriptSavedRef.current = onTranscriptSaved;
  }, [
    draftCommittedText,
    enabled,
    isSessionJoined,
    onTranscriptSaved,
    pairedSessionId,
    sessionTitle,
  ]);

  useEffect(() => {
    if (!liveInterimText) {
      saveMobileLiveDraft(draftCommittedText, '', {
        ...activeSessionMetaRef.current,
        title: sessionTitle,
      });
      return;
    }

    const saveTimer = window.setTimeout(() => {
      saveMobileLiveDraft(draftCommittedText, liveInterimText, {
        ...activeSessionMetaRef.current,
        title: sessionTitle,
      });
    }, 600);

    return () => {
      window.clearTimeout(saveTimer);
    };
  }, [draftCommittedText, liveInterimText, sessionTitle]);

  const emitAudioLevels = useCallback((nextLevels: readonly number[]) => {
    for (const listener of levelListenersRef.current) {
      listener(nextLevels);
    }
  }, []);

  const subscribeAudioLevels = useCallback(
    (listener: (levels: readonly number[]) => void) => {
      levelListenersRef.current.add(listener);
      return () => {
        levelListenersRef.current.delete(listener);
      };
    },
    [],
  );

  const clearRestartTimer = useCallback(() => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  }, []);

  const stopMeterTimer = useCallback(() => {
    if (meterTimerRef.current !== null) {
      window.clearInterval(meterTimerRef.current);
      meterTimerRef.current = null;
    }
  }, []);

  const resolveStopFlush = useCallback(() => {
    const resolver = stopFlushResolverRef.current;
    stopFlushResolverRef.current = null;
    resolver?.();
  }, []);

  const removeNativeListeners = useCallback(async () => {
    const handles = nativeListenersRef.current;
    nativeListenersRef.current = [];
    for (const handle of handles) {
      await handle.remove().catch(() => { });
    }
  }, []);

  const canTransmitToRoom = useCallback(() => {
    return Boolean(
      enabledRef.current &&
      pairedSessionIdRef.current &&
      isSessionJoinedRef.current &&
      socketRef.current?.connected,
    );
  }, []);

  const commitFinalUtterance = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      currentPartialRef.current = '';
      setLiveInterimText('');
      if (!text) return;

      receivedSpeechInCycleRef.current = true;
      consecutiveFastFailuresRef.current = 0;
      busyRetriesRef.current = 0;
      setLastRecognizedText(text);

      const nextDraft = draftCommittedRef.current
        ? `${draftCommittedRef.current} ${text}`
        : text;
      draftCommittedRef.current = nextDraft;
      setDraftCommittedText(nextDraft);

      if (canTransmitToRoom()) {
        console.info('[VoiceStream] Sending final transcript chunk:', {
          sessionId: pairedSessionIdRef.current,
          length: text.length,
        });
        emitTranscriptUpdate(socketRef.current, {
          sessionId: pairedSessionIdRef.current,
          text,
          isFinal: true,
        });
        setSentBadge(true);
      } else {
        console.info('[VoiceStream] Stored local transcript chunk (room not connected):', {
          pairedSessionId: pairedSessionIdRef.current,
          isSessionJoined: isSessionJoinedRef.current,
          socketConnected: Boolean(socketRef.current?.connected),
          length: text.length,
        });
      }
    },
    [canTransmitToRoom],
  );

  const emitInterimUtterance = useCallback(
    (rawText: string) => {
      const text = rawText.trim();
      if (!text || text === currentPartialRef.current) return;

      receivedSpeechInCycleRef.current = true;
      consecutiveFastFailuresRef.current = 0;
      busyRetriesRef.current = 0;
      currentPartialRef.current = text;
      setLiveInterimText(text);
      if (canTransmitToRoom()) {
        emitTranscriptUpdate(socketRef.current, {
          sessionId: pairedSessionIdRef.current,
          text,
          isFinal: false,
        });
      }
    },
    [canTransmitToRoom],
  );

  const stopMic = useCallback(async () => {
    const activeSeq = sessionSeqRef.current;
    micActiveRef.current = false;
    clearRestartTimer();
    stopMeterTimer();
    setIsRecording(false);
    emitAudioLevels(IDLE_AUDIO_LEVELS);

    if (canTransmitToRoom()) {
      emitVoiceStatus(socketRef.current, {
        sessionId: pairedSessionIdRef.current,
        active: false,
      });
    }

    if (Capacitor.isNativePlatform()) {
      stoppingFlushSeqRef.current = activeSeq;
      const flushComplete = new Promise<void>((resolve) => {
        const timer = window.setTimeout(() => {
          stopFlushResolverRef.current = null;
          resolve();
        }, STOP_FLUSH_TIMEOUT_MS);

        stopFlushResolverRef.current = () => {
          window.clearTimeout(timer);
          resolve();
        };
      });

      await SpeechRecognition.setPTTState({ held: false, mute: false }).catch(() => { });
      await SpeechRecognition.stop().catch(() => { });
      const status = await SpeechRecognition.isListening().catch(() => ({ listening: false }));
      if (status.listening && stoppingFlushSeqRef.current === activeSeq) {
        await SpeechRecognition.forceStop({ timeout: 200 }).catch(() => { });
      }

      await flushComplete;

      if (stoppingFlushSeqRef.current !== activeSeq || sessionSeqRef.current !== activeSeq) {
        return;
      }

      stoppingFlushSeqRef.current = 0;
      readyForNextSessionRef.current = true;
      sessionSeqRef.current = activeSeq + 1;
      await removeNativeListeners();

      const trailingPartial = currentPartialRef.current;
      if (trailingPartial) {
        await commitFinalUtterance(trailingPartial);
      } else {
        currentPartialRef.current = '';
        setLiveInterimText('');
      }
      return;
    }

    sessionSeqRef.current = activeSeq + 1;
    const trailingPartial = currentPartialRef.current;
    if (trailingPartial) {
      await commitFinalUtterance(trailingPartial);
    } else {
      currentPartialRef.current = '';
      setLiveInterimText('');
    }

    if (webRecognitionRef.current) {
      const recognition = webRecognitionRef.current;
      webRecognitionRef.current = null;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        recognition.stop();
      } catch {
        webRecognitionRef.current = null;
      }
    }
  }, [
    canTransmitToRoom,
    clearRestartTimer,
    commitFinalUtterance,
    emitAudioLevels,
    removeNativeListeners,
    stopMeterTimer,
  ]);

  const startNativeRecognitionCycle = useCallback(
    async (expectedSeq: number) => {
      if (
        !micActiveRef.current ||
        fatalErrorRef.current ||
        sessionSeqRef.current !== expectedSeq
      ) {
        return;
      }

      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        await stopMic();
        return;
      }

      const activeLocale = MALAYALAM_LOCALES[activeLocaleIndexRef.current] ?? 'ml-IN';
      const useOnDevice = useOnDeviceRef.current && !onDeviceDisabledRef.current;

      const scheduleBusyRetry = (reason: string) => {
        busyRetriesRef.current += 1;
        if (busyRetriesRef.current > MAX_BUSY_RETRIES) {
          console.warn('[VoiceStream] Busy retry limit reached:', { reason });
          setErrorMessage(
            'Speech recognizer remained busy. Wait a moment and tap the mic to try again.',
          );
          void stopMic();
          return;
        }
        clearRestartTimer();
        restartTimerRef.current = window.setTimeout(() => {
          void startNativeRecognitionCycle(expectedSeq);
        }, BUSY_RETRY_DELAY_MS);
      };

      if (!readyForNextSessionRef.current) {
        scheduleBusyRetry('waiting_for_ready');
        return;
      }

      const listeningStatus = await SpeechRecognition.isListening().catch(() => ({
        listening: false,
      }));
      if (!micActiveRef.current || sessionSeqRef.current !== expectedSeq) return;
      if (listeningStatus.listening) {
        scheduleBusyRetry('still_listening');
        return;
      }

      busyRetriesRef.current = 0;
      cycleStartedAtRef.current = Date.now();
      receivedSpeechInCycleRef.current = false;
      lastErrorCodeRef.current = null;
      nativeAccumulatedRef.current = '';
      readyForNextSessionRef.current = false;

      const buildStartOptions = (withOnDevice: boolean) => ({
        language: activeLocale,
        partialResults: true,
        popup: false,
        continuousPTT: false,
        keepListeningMs: 300000,
        muteRecognizerBeep: true,
        ...(withOnDevice ? { useOnDeviceRecognition: true } : {}),
      });

      const startOptions = buildStartOptions(useOnDevice);
      console.info('[VoiceStream] Starting native speech recognition cycle:', startOptions);

      try {
        await SpeechRecognition.start(startOptions);
      } catch (error) {
        readyForNextSessionRef.current = true;
        if (!micActiveRef.current || sessionSeqRef.current !== expectedSeq) return;
        const message = formatErrorMessage(error, '').toLowerCase();
        console.warn('[VoiceStream] SpeechRecognition.start rejected:', {
          locale: activeLocale,
          useOnDevice,
          message,
          error,
        });

        if (message.includes('already running')) {
          scheduleBusyRetry('already_running');
          return;
        }

        if (useOnDevice) {
          onDeviceDisabledRef.current = true;
          useOnDeviceRef.current = false;
          readyForNextSessionRef.current = false;
          try {
            await SpeechRecognition.start(buildStartOptions(false));
            return;
          } catch (fallbackError) {
            readyForNextSessionRef.current = true;
            if (!micActiveRef.current || sessionSeqRef.current !== expectedSeq) return;
            if (formatErrorMessage(fallbackError, '').toLowerCase().includes('already running')) {
              scheduleBusyRetry('already_running_fallback');
              return;
            }
          }
        }

        setErrorMessage(formatErrorMessage(error, 'Unable to start Malayalam speech recognition.'));
        await stopMic();
      }
    },
    [clearRestartTimer, stopMic],
  );

  const startWebSpeechFallback = useCallback(() => {
    const RecognitionCtor = getBrowserSpeechRecognitionCtor();
    if (!RecognitionCtor) {
      micActiveRef.current = false;
      setIsRecording(false);
      setSpeechAvailable(false);
      setErrorMessage(
        'Browser speech recognition is unavailable. Use Chrome or run on Android.',
      );
      return false;
    }

    const recognition = new RecognitionCtor();
    recognition.lang = MALAYALAM_LOCALES[0];
    recognition.interimResults = true;
    recognition.continuous = true;
    console.info('[VoiceStream] Starting Web Speech API recognition:', {
      lang: recognition.lang,
      interimResults: recognition.interimResults,
      continuous: recognition.continuous,
    });

    recognition.onresult = (event) => {
      let interimChunk = '';
      let finalChunk = '';

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result?.[0]?.transcript ?? '';
        if (result?.isFinal) {
          finalChunk += ` ${transcript}`;
        } else {
          interimChunk += ` ${transcript}`;
        }
      }

      if (finalChunk.trim()) {
        console.info('[VoiceStream] Web Speech final chunk received:', {
          length: finalChunk.trim().length,
        });
        void commitFinalUtterance(finalChunk);
      }
      if (interimChunk.trim()) {
        emitInterimUtterance(interimChunk);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'no-speech' || event.error === 'aborted') return;
      console.error('[VoiceStream] Web Speech recognition error:', event.error);
      if (event.error === 'language-not-supported') {
        fatalErrorRef.current = true;
        setErrorMessage(
          'Malayalam (ml-IN) speech recognition is not supported by this browser. Use Chrome or the Android app.',
        );
        void stopMic();
        return;
      }
      fatalErrorRef.current = true;
      setErrorMessage(`Speech recognition error: ${event.error}`);
      void stopMic();
    };

    recognition.onend = () => {
      if (!micActiveRef.current || fatalErrorRef.current) return;
      clearRestartTimer();
      restartTimerRef.current = window.setTimeout(() => {
        if (!micActiveRef.current || !webRecognitionRef.current) return;
        try {
          webRecognitionRef.current.start();
        } catch {
          void stopMic();
        }
      }, RESTART_DELAY_MS);
    };

    webRecognitionRef.current = recognition;
    stopMeterTimer();
    meterTimerRef.current = window.setInterval(() => {
      const wave = Math.sin(Date.now() / 160) * 0.28 + 0.56;
      emitAudioLevels(mapLevelToBars(wave));
    }, 110);

    try {
      recognition.start();
      return true;
    } catch (error) {
      setErrorMessage(formatErrorMessage(error, 'Unable to start browser speech recognition.'));
      void stopMic();
      return false;
    }
  }, [clearRestartTimer, commitFinalUtterance, emitInterimUtterance, stopMeterTimer, stopMic]);

  const startMic = useCallback(async () => {
    if (micActiveRef.current) return;

    const mySeq = sessionSeqRef.current + 1;
    sessionSeqRef.current = mySeq;
    stoppingFlushSeqRef.current = 0;
    resolveStopFlush();
    micActiveRef.current = true;
    fatalErrorRef.current = false;
    useOnDeviceRef.current = false;
    onDeviceDisabledRef.current = false;
    readyForNextSessionRef.current = true;
    nativeAccumulatedRef.current = '';
    activeLocaleIndexRef.current = 0;
    consecutiveFastFailuresRef.current = 0;
    busyRetriesRef.current = 0;
    currentPartialRef.current = '';

    setErrorMessage(null);
    setSentBadge(false);
    setLiveInterimText('');
    setIsRecording(true);

    if (!Capacitor.isNativePlatform()) {
      const started = startWebSpeechFallback();
      if (started && micActiveRef.current && sessionSeqRef.current === mySeq && canTransmitToRoom()) {
        emitVoiceStatus(socketRef.current, {
          sessionId: pairedSessionIdRef.current,
          active: true,
        });
      }
      return;
    }

    try {
      const availability = await SpeechRecognition.available();
      if (!micActiveRef.current || sessionSeqRef.current !== mySeq) return;

      console.info('[VoiceStream] Native SpeechRecognition.available():', availability);
      setSpeechAvailable(availability.available);
      if (!availability.available) {
        setErrorMessage(
          'Speech recognition service is unavailable on this device. Install Google Speech Services to continue.',
        );
        await stopMic();
        return;
      }

      const permission = await SpeechRecognition.requestPermissions();
      if (!micActiveRef.current || sessionSeqRef.current !== mySeq) return;

      console.info('[VoiceStream] Native speech permission:', permission);
      if (permission.speechRecognition !== 'granted') {
        setErrorMessage('Microphone permission is required for Malayalam speech streaming.');
        await stopMic();
        return;
      }

      const preferredLocale = await resolvePreferredMalayalamLocale();
      if (!micActiveRef.current || sessionSeqRef.current !== mySeq) return;
      const preferredIndex = MALAYALAM_LOCALES.indexOf(preferredLocale);
      activeLocaleIndexRef.current = preferredIndex >= 0 ? preferredIndex : 0;

      await removeNativeListeners();
      if (!micActiveRef.current || sessionSeqRef.current !== mySeq) return;

      const isAcceptingSequence = () =>
        sessionSeqRef.current === mySeq &&
        (micActiveRef.current || stoppingFlushSeqRef.current === mySeq);

      const partialHandle = await SpeechRecognition.addListener('partialResults', (event) => {
        if (!isAcceptingSequence()) return;
        console.log('[VoiceStream][RAW partialResults]', {
          matches: event.matches,
          accumulated: event.accumulated,
          accumulatedText: event.accumulatedText,
          isRestarting: event.isRestarting,
          forced: event.forced,
        });
        const latestMatch = event.matches?.[0]?.trim() ?? '';
        const accumulated = event.accumulated?.trim() ?? '';
        const accumulatedFull = event.accumulatedText?.trim() ?? '';
        console.debug('[VoiceStream] partialResults event:', {
          hasMatches: Boolean(latestMatch),
          hasAccumulated: Boolean(accumulated),
          hasAccumulatedText: Boolean(accumulatedFull),
          isRestarting: Boolean(event.isRestarting),
          forced: Boolean(event.forced),
        });

        if (accumulatedFull || event.forced) {
          const finalPhrase = extractAccumulatedDelta(
            nativeAccumulatedRef.current,
            accumulatedFull,
            latestMatch || currentPartialRef.current,
          );
          nativeAccumulatedRef.current = accumulatedFull || nativeAccumulatedRef.current;
          currentPartialRef.current = '';
          setLiveInterimText('');
          if (finalPhrase) {
            void commitFinalUtterance(finalPhrase);
          }
          return;
        }

        if (event.isRestarting) {
          const finalizedPhrase = extractAccumulatedDelta(
            nativeAccumulatedRef.current,
            accumulated,
            latestMatch || currentPartialRef.current,
          );
          nativeAccumulatedRef.current =
            accumulated ||
            [nativeAccumulatedRef.current, finalizedPhrase].filter(Boolean).join(' ');
          currentPartialRef.current = '';
          setLiveInterimText('');
          if (finalizedPhrase) {
            void commitFinalUtterance(finalizedPhrase);
          }
          return;
        }

        if (accumulated && accumulated !== nativeAccumulatedRef.current) {
          const promotedPhrase = extractAccumulatedDelta(
            nativeAccumulatedRef.current,
            accumulated,
            '',
          );
          nativeAccumulatedRef.current = accumulated;
          if (promotedPhrase) {
            void commitFinalUtterance(promotedPhrase);
          }
        }

        if (latestMatch) {
          emitInterimUtterance(latestMatch);
        }
      });

      const segmentHandle = await SpeechRecognition.addListener('segmentResults', (event) => {
        if (!isAcceptingSequence()) return;
        console.log('[VoiceStream][RAW segmentResults]', {
          matches: event.matches,
        });
        const finalized = event.matches?.[0]?.replace(/\s+/g, ' ').trim() ?? '';
        console.debug('[VoiceStream] segmentResults event:', { length: finalized.length });
        if (finalized) {
          nativeAccumulatedRef.current = [nativeAccumulatedRef.current, finalized]
            .filter(Boolean)
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
          void commitFinalUtterance(finalized);
        }
      });

      const levelHandle = await SpeechRecognition.addListener('audioLevel', (event) => {
        if (!micActiveRef.current || sessionSeqRef.current !== mySeq) return;
        emitAudioLevels(mapLevelToBars(event.level));
      });

      const errorHandle = await SpeechRecognition.addListener('error', (event) => {
        if (!micActiveRef.current || sessionSeqRef.current !== mySeq) return;
        lastErrorCodeRef.current = event.code;
        const cycleDuration = Date.now() - cycleStartedAtRef.current;
        console.warn('[VoiceStream] Native speech error event:', {
          state: micActiveRef.current ? 'recording' : 'stopped',
          reason: SILENCE_ERROR_CODES.has(event.code) ? 'silence' : 'error',
          errorCode: event.code,
          cycleDuration,
          message: event.message,
          locale: MALAYALAM_LOCALES[activeLocaleIndexRef.current],
          useOnDevice: useOnDeviceRef.current,
        });
        if (SILENCE_ERROR_CODES.has(event.code)) {
          consecutiveFastFailuresRef.current = 0;
          return;
        }

        if (LOCALE_ERROR_CODES.has(event.code)) {
          if (useOnDeviceRef.current) {
            onDeviceDisabledRef.current = true;
            useOnDeviceRef.current = false;
            return;
          }
          if (activeLocaleIndexRef.current < MALAYALAM_LOCALES.length - 1) {
            activeLocaleIndexRef.current += 1;
            console.info('[VoiceStream] Switching Malayalam locale fallback:', {
              nextLocale: MALAYALAM_LOCALES[activeLocaleIndexRef.current],
            });
            return;
          }
          fatalErrorRef.current = true;
          setErrorMessage(
            'Malayalam (ml-IN) speech recognition is not enabled on this device. Install or update Google Speech Services and enable Malayalam language support.',
          );
          void stopMic();
          return;
        }

        if (
          NETWORK_ERROR_CODES.has(event.code) &&
          !useOnDeviceRef.current &&
          !onDeviceDisabledRef.current
        ) {
          const currentLocale = MALAYALAM_LOCALES[activeLocaleIndexRef.current] ?? 'ml-IN';
          void SpeechRecognition.isOnDeviceRecognitionAvailable({ language: currentLocale })
            .then(({ available }) => {
              if (available && micActiveRef.current && sessionSeqRef.current === mySeq) {
                useOnDeviceRef.current = true;
              } else if (!available && micActiveRef.current && sessionSeqRef.current === mySeq) {
                onDeviceDisabledRef.current = true;
                setErrorMessage(
                  'Speech recognition needs an active internet connection for Malayalam (ml-IN).',
                );
              }
            })
            .catch(() => { });
          return;
        }

        if (FATAL_ERROR_CODES.has(event.code)) {
          fatalErrorRef.current = true;
          setErrorMessage(event.message || 'Microphone speech recognition failed.');
          void stopMic();
        }
      });

      const readyHandle = await SpeechRecognition.addListener('readyForNextSession', () => {
        if (sessionSeqRef.current !== mySeq) return;
        readyForNextSessionRef.current = true;
      });

      const stateHandle = await SpeechRecognition.addListener('listeningState', (event) => {
        const eventState = event.state ?? event.status ?? 'unknown';
        const errorCode = event.errorCode ?? lastErrorCodeRef.current ?? null;
        const cycleDuration =
          cycleStartedAtRef.current > 0 ? Date.now() - cycleStartedAtRef.current : 0;
        console.info('[VoiceStream] listeningState event:', {
          state: eventState,
          reason: event.reason ?? null,
          errorCode,
          cycleDuration,
        });
        const stopped = event.state === 'stopped' || event.status === 'stopped';
        if (!stopped) return;

        readyForNextSessionRef.current = true;

        if (stoppingFlushSeqRef.current === mySeq) {
          resolveStopFlush();
          return;
        }

        if (!micActiveRef.current || sessionSeqRef.current !== mySeq) {
          return;
        }

        const pendingText = currentPartialRef.current;
        if (pendingText) {
          void commitFinalUtterance(pendingText);
        }

        if (fatalErrorRef.current) {
          return;
        }

        if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
          void stopMic();
          return;
        }

        const isSilenceStop = errorCode ? SILENCE_ERROR_CODES.has(errorCode) : false;
        const isRapidEmptyCycle =
          !isSilenceStop && !receivedSpeechInCycleRef.current && cycleDuration < RAPID_EMPTY_CYCLE_MS;
        const isEngineFailure =
          !isSilenceStop &&
          !receivedSpeechInCycleRef.current &&
          (errorCode !== null || isRapidEmptyCycle);

        if (isSilenceStop || receivedSpeechInCycleRef.current) {
          consecutiveFastFailuresRef.current = 0;
        } else if (isEngineFailure) {
          if (useOnDeviceRef.current && !onDeviceDisabledRef.current) {
            onDeviceDisabledRef.current = true;
            useOnDeviceRef.current = false;
          } else {
            consecutiveFastFailuresRef.current += 1;
          }
        } else {
          consecutiveFastFailuresRef.current = 0;
        }

        if (consecutiveFastFailuresRef.current >= MAX_CONSECUTIVE_FAST_FAILURES) {
          const failureMessage = errorCode
            ? `Malayalam speech recognition stopped (${errorCode}). Verify Google Speech Services and microphone access, then tap Mic again.`
            : 'Malayalam speech recognition closed immediately without capturing speech. Check Google Speech Services and microphone access.';
          console.error('[VoiceStream] Aborting after repeated engine failures:', {
            errorCode,
            cycleDuration,
            failures: consecutiveFastFailuresRef.current,
          });
          setErrorMessage(failureMessage);
          void stopMic();
          return;
        }

        const delay =
          errorCode === 'RECOGNIZER_BUSY'
            ? BUSY_RETRY_DELAY_MS
            : isSilenceStop
              ? SILENCE_RESTART_DELAY_MS
              : Math.min(800, RESTART_DELAY_MS + consecutiveFastFailuresRef.current * 180);

        clearRestartTimer();
        restartTimerRef.current = window.setTimeout(() => {
          void startNativeRecognitionCycle(mySeq);
        }, delay);
      });

      if (!micActiveRef.current || sessionSeqRef.current !== mySeq) {
        await partialHandle.remove().catch(() => { });
        await segmentHandle.remove().catch(() => { });
        await levelHandle.remove().catch(() => { });
        await errorHandle.remove().catch(() => { });
        await readyHandle.remove().catch(() => { });
        await stateHandle.remove().catch(() => { });
        return;
      }

      nativeListenersRef.current = [
        partialHandle,
        segmentHandle,
        levelHandle,
        errorHandle,
        readyHandle,
        stateHandle,
      ];

      if (canTransmitToRoom()) {
        emitVoiceStatus(socketRef.current, {
          sessionId: pairedSessionIdRef.current,
          active: true,
        });
      }

      await startNativeRecognitionCycle(mySeq);
    } catch (error) {
      if (sessionSeqRef.current !== mySeq) return;
      setErrorMessage(
        formatErrorMessage(error, 'Unable to initialize mobile speech recognition.'),
      );
      await stopMic();
    }
  }, [
    canTransmitToRoom,
    clearRestartTimer,
    commitFinalUtterance,
    emitAudioLevels,
    emitInterimUtterance,
    removeNativeListeners,
    resolveStopFlush,
    startNativeRecognitionCycle,
    startWebSpeechFallback,
    stopMic,
  ]);

  const toggleMic = useCallback(async () => {
    if (micActiveRef.current) {
      await stopMic();
      return;
    }
    await startMic();
  }, [startMic, stopMic]);

  const sendCurrentPhrase = useCallback(async () => {
    const text = (liveInterimText || lastRecognizedText).trim();
    if (!text) return;
    await commitFinalUtterance(text);
  }, [commitFinalUtterance, lastRecognizedText, liveInterimText]);

  const handleTitleChange = useCallback((nextTitle: string) => {
    const clipped = nextTitle.slice(0, 120);
    sessionTitleRef.current = clipped;
    setSessionTitle(clipped);
  }, []);

  const saveSession = useCallback(async () => {
    const fullText = [draftCommittedRef.current.trim(), currentPartialRef.current.trim()]
      .filter(Boolean)
      .join(' ')
      .trim();
    if (!fullText) return;

    const customTitle = sessionTitleRef.current.trim();
    const saved = activeSessionMetaRef.current
      ? createSavedTranscript(fullText, activeSessionMetaRef.current.createdAt, customTitle)
      : createSavedTranscript(fullText, Date.now(), customTitle);
    const resolvedEntry: SavedTranscript = activeSessionMetaRef.current
      ? { ...saved, id: activeSessionMetaRef.current.id }
      : saved;

    activeSessionMetaRef.current = { id: resolvedEntry.id, createdAt: resolvedEntry.createdAt };
    saveMobileLiveDraft(draftCommittedRef.current, currentPartialRef.current, {
      ...activeSessionMetaRef.current,
      title: sessionTitleRef.current,
    });
    await onTranscriptSavedRef.current?.(resolvedEntry);
    emitTranscriptSave(socketRef.current, pairedSessionIdRef.current, resolvedEntry);
    triggerSavedBadge(true);
  }, [triggerSavedBadge]);

  const loadTranscriptEntry = useCallback((entry: SavedTranscript) => {
    const nextText = entry.text.trim();
    activeSessionMetaRef.current = { id: entry.id, createdAt: entry.createdAt };
    draftCommittedRef.current = nextText;
    currentPartialRef.current = '';
    sessionTitleRef.current = entry.title;
    setDraftCommittedText(nextText);
    setLiveInterimText('');
    setLastRecognizedText(nextText);
    setSessionTitle(entry.title);
    saveMobileLiveDraft(nextText, '', {
      id: entry.id,
      createdAt: entry.createdAt,
      title: entry.title,
    });
  }, []);

  const syncSavedTranscript = useCallback((entry: SavedTranscript) => {
    if (activeSessionMetaRef.current?.id === entry.id) {
      sessionTitleRef.current = entry.title;
      setSessionTitle(entry.title);
      saveMobileLiveDraft(draftCommittedRef.current, currentPartialRef.current, {
        id: entry.id,
        createdAt: entry.createdAt,
        title: entry.title,
      });
    }
    emitTranscriptSave(socketRef.current, pairedSessionIdRef.current, entry);
  }, []);

  const clearDraft = useCallback(() => {
    activeSessionMetaRef.current = null;
    draftCommittedRef.current = '';
    currentPartialRef.current = '';
    sessionTitleRef.current = '';
    setDraftCommittedText('');
    setLiveInterimText('');
    setLastRecognizedText('');
    setSessionTitle('');
    clearMobileLiveDraft();
  }, []);

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  const attemptAutoJoin = useCallback(async (socket: Socket, candidateCode: string) => {
    const response = await joinRelaySession(socket, candidateCode, 'mobile');
    if (response.ok) {
      saveMobileSessionId(response.sessionId);
      pairedSessionIdRef.current = response.sessionId;
      isSessionJoinedRef.current = true;
      setPairedSessionId(response.sessionId);
      setIsSessionJoined(true);
      setPairingError(null);
      if (micActiveRef.current) {
        emitVoiceStatus(socket, { sessionId: response.sessionId, active: true });
      }
      return response;
    }

    isSessionJoinedRef.current = false;
    setIsSessionJoined(false);
    setIsLaptopConnected(false);
    setPairingError(response.error);
    return response;
  }, []);

  const waitForSocketConnection = useCallback(async (): Promise<Socket | null> => {
    const socket = socketRef.current;
    if (!socket) return null;
    if (socket.connected) return socket;

    socket.connect();

    const connected = await new Promise<boolean>((resolve) => {
      const timeout = window.setTimeout(() => {
        socket.off('connect', handleConnect);
        resolve(false);
      }, 4500);

      const handleConnect = () => {
        window.clearTimeout(timeout);
        resolve(true);
      };

      socket.once('connect', handleConnect);
    });

    return connected ? socket : null;
  }, []);

  const pairWithCode = useCallback(
    async (rawInput: string): Promise<PairResult> => {
      const code = extractPairingCode(rawInput);
      if (!code) {
        const message = 'Enter a valid 6-character pairing code.';
        setPairingError(message);
        return { ok: false, error: message };
      }

      const socket = await waitForSocketConnection();
      if (!socket) {
        const message =
          "Can't reach PatterSync. Make sure the desktop app is open and both devices are on the same Wi-Fi.";
        setPairingError(message);
        return { ok: false, error: message };
      }

      setPairingError(null);
      const response = await joinRelaySession(socket, code, 'mobile');
      if (!response.ok) {
        setPairingError(response.error);
        return { ok: false, error: response.error };
      }

      saveMobileSessionId(response.sessionId);
      pairedSessionIdRef.current = response.sessionId;
      isSessionJoinedRef.current = true;
      setPairedSessionId(response.sessionId);
      setIsSessionJoined(true);
      setPairingError(null);
      return { ok: true, sessionId: response.sessionId };
    },
    [waitForSocketConnection],
  );

  const unpairSession = useCallback(async () => {
    if (micActiveRef.current) {
      await stopMic();
    }

    const previousId = pairedSessionIdRef.current;
    if (previousId && socketRef.current?.connected) {
      await leaveRelaySession(socketRef.current, previousId);
    }

    clearMobileSessionId();
    pairedSessionIdRef.current = '';
    isSessionJoinedRef.current = false;
    setPairedSessionId('');
    setIsSessionJoined(false);
    setIsLaptopConnected(false);
    setPairingError(null);
  }, [stopMic]);

  useEffect(() => {
    if (!enabled) {
      setIsSocketConnected(false);
      setIsSessionJoined(false);
      setIsLaptopConnected(false);
      socketRef.current?.disconnect();
      socketRef.current = null;
      return;
    }

    const socket = createRelaySocket();
    socketRef.current = socket;

    const handleConnect = () => {
      setIsSocketConnected(true);
      const saved = getSavedMobileSessionId() ?? pairedSessionIdRef.current;
      if (saved) {
        void attemptAutoJoin(socket, saved);
      }
    };

    const handleDisconnect = () => {
      setIsSocketConnected(false);
      setIsSessionJoined(false);
      setIsLaptopConnected(false);
      isSessionJoinedRef.current = false;
    };

    const handleDeviceConnected = (payload: DeviceConnectionBroadcast) => {
      if (payload?.role === 'laptop') {
        setIsLaptopConnected(true);
        setPairingError(null);
      }
    };

    const handleDeviceDisconnected = (payload: DeviceConnectionBroadcast) => {
      if (payload?.role === 'laptop') {
        setIsLaptopConnected(false);
      }
    };

    const handleTranscriptSave = (rawPayload: unknown) => {
      const saved = parseSavedTranscriptPayload(rawPayload);
      if (!saved) return;
      setIsLaptopConnected(true);
      const cleanCurrent = [draftCommittedRef.current.trim(), currentPartialRef.current.trim()]
        .filter(Boolean)
        .join(' ')
        .trim();
      if (
        activeSessionMetaRef.current?.id === saved.id ||
        (cleanCurrent && cleanCurrent === saved.text.trim())
      ) {
        activeSessionMetaRef.current = { id: saved.id, createdAt: saved.createdAt };
        sessionTitleRef.current = saved.title;
        setSessionTitle(saved.title);
        saveMobileLiveDraft(draftCommittedRef.current, currentPartialRef.current, {
          ...activeSessionMetaRef.current,
          title: saved.title,
        });
      }
      void onTranscriptSavedRef.current?.(saved);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on(SOCKET_EVENTS.DEVICE_CONNECTED, handleDeviceConnected);
    socket.on(SOCKET_EVENTS.DEVICE_DISCONNECTED, handleDeviceDisconnected);
    socket.on(SOCKET_EVENTS.TRANSCRIPT_SAVE, handleTranscriptSave);
    socket.connect();

    const unsubscribeResume = subscribeAuthResume(() => {
      const saved = getSavedMobileSessionId() ?? pairedSessionIdRef.current;
      if (!saved) return;

      if (!socket.connected) {
        socket.connect();
        return;
      }

      if (!isSessionJoinedRef.current) {
        void attemptAutoJoin(socket, saved);
      }
    });

    return () => {
      unsubscribeResume();
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off(SOCKET_EVENTS.DEVICE_CONNECTED, handleDeviceConnected);
      socket.off(SOCKET_EVENTS.DEVICE_DISCONNECTED, handleDeviceDisconnected);
      socket.off(SOCKET_EVENTS.TRANSCRIPT_SAVE, handleTranscriptSave);
      if (micActiveRef.current && pairedSessionIdRef.current && isSessionJoinedRef.current) {
        emitVoiceStatus(socket, {
          sessionId: pairedSessionIdRef.current,
          active: false,
        });
      }
      socket.disconnect();
      if (socketRef.current === socket) {
        socketRef.current = null;
      }
      isSessionJoinedRef.current = false;
      setIsSocketConnected(false);
      setIsSessionJoined(false);
      setIsLaptopConnected(false);
    };
  }, [attemptAutoJoin, enabled]);

  useEffect(() => {
    if (!isRecording || !Capacitor.isNativePlatform()) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && micActiveRef.current) {
        void stopMic();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isRecording, stopMic]);

  useEffect(() => {
    return () => {
      void stopMic();
    };
  }, [stopMic]);

  const fullDraftText = useMemo(() => {
    const committed = draftCommittedText.trim();
    const interim = liveInterimText.trim();
    if (!committed) return interim;
    if (!interim) return committed;
    return `${committed} ${interim}`;
  }, [draftCommittedText, liveInterimText]);

  const currentPhrase = useMemo<MobileTranscript>(
    () => ({
      id: isRecording ? 'live-stream' : 'live-draft',
      unicode: fullDraftText || lastRecognizedText,
      karthika: '',
      timestamp: 'Just now',
    }),
    [fullDraftText, isRecording, lastRecognizedText],
  );

  return {
    pairedSessionId,
    isSessionJoined,
    isLaptopConnected,
    isSocketConnected,
    pairingError,
    isRecording,
    speechAvailable,
    errorMessage,
    liveInterimText,
    draftCommittedText,
    sessionTitle,
    fullDraftText,
    lastRecognizedText,
    sentBadge,
    savedBadge,
    currentPhrase,
    subscribeAudioLevels,
    pairWithCode,
    unpairSession,
    toggleMic,
    startMic,
    stopMic,
    sendCurrentPhrase,
    handleTitleChange,
    saveSession,
    syncSavedTranscript,
    loadTranscriptEntry,
    clearDraft,
    clearError,
  };
}
