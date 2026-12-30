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

const MALAYALAM_LOCALE = 'ml-IN';
const SEGMENTED_KEEP_LISTENING_MS = 60000;
const RESTART_DELAY_MS = 40;
const BUSY_RETRY_DELAY_MS = 350;
const STOP_FLUSH_TIMEOUT_MS = 450;
const RAPID_EMPTY_CYCLE_MS = 250;
const MAX_CONSECUTIVE_FAST_FAILURES = 4;
const SILENCE_ERROR_CODES = new Set(['NO_MATCH', 'SPEECH_TIMEOUT']);
const NETWORK_ERROR_CODES = new Set(['NETWORK', 'NETWORK_TIMEOUT']);
const FATAL_ERROR_CODES = new Set([
  'INSUFFICIENT_PERMISSIONS',
  'AUDIO',
  'NOT_AVAILABLE',
  'RECREATE_FAILED',
]);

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

function getHydratedMobileDraft(): string {
  const draft = getMobileLiveDraft();
  return [draft.committedText.trim(), draft.interimText.trim()].filter(Boolean).join(' ');
}

export function useMobileVoiceStream({
  enabled,
  onTranscriptSaved,
}: UseMobileVoiceStreamOptions) {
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
  const [draftCommittedText, setDraftCommittedText] = useState(() => getHydratedMobileDraft());
  const [lastRecognizedText, setLastRecognizedText] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [levels, setLevels] = useState<readonly number[]>(IDLE_AUDIO_LEVELS);
  const [sentBadge, setSentBadge] = useState(false);
  const { value: savedBadge, trigger: triggerSavedBadge } = useTransientState<boolean>(1500);

  const socketRef = useRef<Socket | null>(null);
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
  const keepListeningDisabledRef = useRef(false);
  const cycleStartedAtRef = useRef(0);
  const receivedSpeechInCycleRef = useRef(false);
  const consecutiveFastFailuresRef = useRef(0);
  const lastErrorCodeRef = useRef<string | null>(null);
  const currentPartialRef = useRef('');
  const draftCommittedRef = useRef(draftCommittedText);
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
    onTranscriptSavedRef.current = onTranscriptSaved;
  }, [draftCommittedText, enabled, isSessionJoined, onTranscriptSaved, pairedSessionId]);

  useEffect(() => {
    saveMobileLiveDraft(draftCommittedText, liveInterimText);
  }, [draftCommittedText, liveInterimText]);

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
      setLastRecognizedText(text);

      const nextDraft = draftCommittedRef.current
        ? `${draftCommittedRef.current} ${text}`
        : text;
      draftCommittedRef.current = nextDraft;
      setDraftCommittedText(nextDraft);

      if (canTransmitToRoom()) {
        emitTranscriptUpdate(socketRef.current, {
          sessionId: pairedSessionIdRef.current,
          text,
          isFinal: true,
        });
        setSentBadge(true);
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
    setLevels(IDLE_AUDIO_LEVELS);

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

      const useOnDevice = useOnDeviceRef.current && !onDeviceDisabledRef.current;
      const keepListeningMs = keepListeningDisabledRef.current ? 0 : SEGMENTED_KEEP_LISTENING_MS;
      cycleStartedAtRef.current = Date.now();
      receivedSpeechInCycleRef.current = false;
      lastErrorCodeRef.current = null;

      const buildStartOptions = (withKeepListening: boolean, withOnDevice: boolean) => ({
        language: MALAYALAM_LOCALE,
        partialResults: true,
        popup: false,
        muteRecognizerBeep: false,
        ...(withKeepListening && keepListeningMs > 0 ? { keepListeningMs } : {}),
        ...(withOnDevice ? { useOnDeviceRecognition: true } : {}),
      });

      const scheduleBusyRetry = () => {
        clearRestartTimer();
        restartTimerRef.current = window.setTimeout(() => {
          void startNativeRecognitionCycle(expectedSeq);
        }, BUSY_RETRY_DELAY_MS);
      };

      try {
        await SpeechRecognition.start(buildStartOptions(true, useOnDevice));
      } catch (error) {
        if (!micActiveRef.current || sessionSeqRef.current !== expectedSeq) return;
        const message = formatErrorMessage(error, '').toLowerCase();

        if (message.includes('already running')) {
          scheduleBusyRetry();
          return;
        }

        if (useOnDevice) {
          onDeviceDisabledRef.current = true;
          useOnDeviceRef.current = false;
          try {
            await SpeechRecognition.start(buildStartOptions(true, false));
            return;
          } catch (fallbackError) {
            if (!micActiveRef.current || sessionSeqRef.current !== expectedSeq) return;
            if (formatErrorMessage(fallbackError, '').toLowerCase().includes('already running')) {
              scheduleBusyRetry();
              return;
            }
          }
        }

        if (keepListeningMs > 0) {
          keepListeningDisabledRef.current = true;
          try {
            await SpeechRecognition.start(buildStartOptions(false, false));
            return;
          } catch (retryError) {
            if (!micActiveRef.current || sessionSeqRef.current !== expectedSeq) return;
            if (formatErrorMessage(retryError, '').toLowerCase().includes('already running')) {
              scheduleBusyRetry();
              return;
            }
            setErrorMessage(
              formatErrorMessage(retryError, 'Unable to start Malayalam speech recognition.'),
            );
            await stopMic();
            return;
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
    recognition.lang = MALAYALAM_LOCALE;
    recognition.interimResults = true;
    recognition.continuous = true;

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
        void commitFinalUtterance(finalChunk);
      }
      if (interimChunk.trim()) {
        emitInterimUtterance(interimChunk);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'no-speech' || event.error === 'aborted') return;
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
      setLevels(mapLevelToBars(wave));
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
    keepListeningDisabledRef.current = false;
    consecutiveFastFailuresRef.current = 0;
    currentPartialRef.current = '';

    setErrorMessage(null);
    setSentBadge(false);
    setElapsed(0);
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

      if (permission.speechRecognition !== 'granted') {
        setErrorMessage('Microphone permission is required for Malayalam speech streaming.');
        await stopMic();
        return;
      }

      await removeNativeListeners();
      if (!micActiveRef.current || sessionSeqRef.current !== mySeq) return;

      const isAcceptingSequence = () =>
        sessionSeqRef.current === mySeq &&
        (micActiveRef.current || stoppingFlushSeqRef.current === mySeq);

      const partialHandle = await SpeechRecognition.addListener('partialResults', (event) => {
        if (!isAcceptingSequence()) return;
        const spoken = event.matches?.[0]?.trim() ?? '';
        if (spoken) {
          emitInterimUtterance(spoken);
        }
      });

      const segmentHandle = await SpeechRecognition.addListener('segmentResults', (event) => {
        if (!isAcceptingSequence()) return;
        const finalized = event.matches?.[0]?.trim() ?? '';
        if (finalized) {
          void commitFinalUtterance(finalized);
        }
      });

      const levelHandle = await SpeechRecognition.addListener('audioLevel', (event) => {
        if (!micActiveRef.current || sessionSeqRef.current !== mySeq) return;
        setLevels(mapLevelToBars(event.level));
      });

      const errorHandle = await SpeechRecognition.addListener('error', (event) => {
        if (!micActiveRef.current || sessionSeqRef.current !== mySeq) return;
        lastErrorCodeRef.current = event.code;
        if (SILENCE_ERROR_CODES.has(event.code)) return;

        if (event.code === 'UNSUPPORTED_LOCALE' && useOnDeviceRef.current) {
          onDeviceDisabledRef.current = true;
          useOnDeviceRef.current = false;
          return;
        }

        if (
          NETWORK_ERROR_CODES.has(event.code) &&
          !useOnDeviceRef.current &&
          !onDeviceDisabledRef.current
        ) {
          void SpeechRecognition.isOnDeviceRecognitionAvailable({ language: MALAYALAM_LOCALE })
            .then(({ available }) => {
              if (available && micActiveRef.current && sessionSeqRef.current === mySeq) {
                useOnDeviceRef.current = true;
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

      const stateHandle = await SpeechRecognition.addListener('listeningState', (event) => {
        const stopped = event.state === 'stopped' || event.status === 'stopped';
        if (!stopped) return;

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

        const cycleDuration = Date.now() - cycleStartedAtRef.current;
        const errorCode = event.errorCode ?? lastErrorCodeRef.current;
        const isSilenceStop = errorCode ? SILENCE_ERROR_CODES.has(errorCode) : false;
        const isEngineFailure =
          !isSilenceStop &&
          !receivedSpeechInCycleRef.current &&
          (errorCode !== null || cycleDuration < RAPID_EMPTY_CYCLE_MS);

        if (isEngineFailure) {
          if (useOnDeviceRef.current && !onDeviceDisabledRef.current) {
            onDeviceDisabledRef.current = true;
            useOnDeviceRef.current = false;
          } else {
            consecutiveFastFailuresRef.current += 1;
          }
        } else if (!isSilenceStop) {
          consecutiveFastFailuresRef.current = 0;
        }

        if (consecutiveFastFailuresRef.current >= MAX_CONSECUTIVE_FAST_FAILURES) {
          setErrorMessage(
            errorCode
              ? `Speech recognition stopped (${errorCode}). Check microphone or Google Speech Services and tap Mic again.`
              : 'Speech recognition stopped repeatedly. Check internet or Google Speech Services.',
          );
          void stopMic();
          return;
        }

        const delay =
          errorCode === 'RECOGNIZER_BUSY'
            ? BUSY_RETRY_DELAY_MS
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
        await stateHandle.remove().catch(() => { });
        return;
      }

      nativeListenersRef.current = [
        partialHandle,
        segmentHandle,
        levelHandle,
        errorHandle,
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

  const saveSession = useCallback(async () => {
    const fullText = [draftCommittedRef.current.trim(), currentPartialRef.current.trim()]
      .filter(Boolean)
      .join(' ')
      .trim();
    if (!fullText) return;

    const saved = createSavedTranscript(fullText);
    await onTranscriptSavedRef.current?.(saved);
    emitTranscriptSave(socketRef.current, pairedSessionIdRef.current, saved);
    triggerSavedBadge(true);
  }, [triggerSavedBadge]);

  const loadTranscriptText = useCallback((rawText: string) => {
    const nextText = rawText.trim();
    draftCommittedRef.current = nextText;
    currentPartialRef.current = '';
    setDraftCommittedText(nextText);
    setLiveInterimText('');
    setLastRecognizedText(nextText);
  }, []);

  const clearDraft = useCallback(() => {
    draftCommittedRef.current = '';
    currentPartialRef.current = '';
    setDraftCommittedText('');
    setLiveInterimText('');
    setLastRecognizedText('');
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
    if (!isRecording) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRecording]);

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
    fullDraftText,
    lastRecognizedText,
    elapsed,
    levels,
    sentBadge,
    savedBadge,
    currentPhrase,
    pairWithCode,
    unpairSession,
    toggleMic,
    startMic,
    stopMic,
    sendCurrentPhrase,
    saveSession,
    loadTranscriptText,
    clearDraft,
    clearError,
  };
}
