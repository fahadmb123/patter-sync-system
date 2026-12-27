import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { SpeechRecognition } from '@capgo/capacitor-speech-recognition';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import {
  IDLE_AUDIO_LEVELS,
  LEVEL_BAR_COUNT,
  sendTranscriptToDesktop,
} from '../lib/bridge';
import type { MobileTranscript } from '../lib/mockData';
import {
  createRelaySocket,
  emitTranscriptUpdate,
  emitVoiceStatus,
  joinRelaySession,
} from '../services/socketClient';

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
  sessionId: string;
  enabled: boolean;
  onCommitted?: () => void;
}

const MALAYALAM_LOCALE = 'ml-IN';
const RESTART_DELAY_MS = 160;
const BUSY_RETRY_DELAY_MS = 320;
const SILENCE_ERROR_CODES = new Set(['NO_MATCH', 'SPEECH_TIMEOUT']);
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

export function useMobileVoiceStream({
  sessionId,
  enabled,
  onCommitted,
}: UseMobileVoiceStreamOptions) {
  const [isRecording, setIsRecording] = useState(false);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [speechAvailable, setSpeechAvailable] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [liveInterimText, setLiveInterimText] = useState('');
  const [lastRecognizedText, setLastRecognizedText] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [levels, setLevels] = useState<readonly number[]>(IDLE_AUDIO_LEVELS);
  const [sentBadge, setSentBadge] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const sessionIdRef = useRef(sessionId);
  const enabledRef = useRef(enabled);
  const micActiveRef = useRef(false);
  const fatalErrorRef = useRef(false);
  const useOnDeviceRef = useRef(false);
  const currentPartialRef = useRef('');
  const restartTimerRef = useRef<number | null>(null);
  const meterTimerRef = useRef<number | null>(null);
  const nativeListenersRef = useRef<PluginListenerHandle[]>([]);
  const webRecognitionRef = useRef<BrowserSpeechRecognitionInstance | null>(null);
  const onCommittedRef = useRef(onCommitted);

  useEffect(() => {
    sessionIdRef.current = sessionId;
    enabledRef.current = enabled;
    onCommittedRef.current = onCommitted;
  }, [enabled, onCommitted, sessionId]);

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

  const removeNativeListeners = useCallback(async () => {
    const handles = nativeListenersRef.current;
    nativeListenersRef.current = [];
    for (const handle of handles) {
      await handle.remove().catch(() => {});
    }
  }, []);

  const commitFinalUtterance = useCallback(async (rawText: string) => {
    const text = rawText.trim();
    currentPartialRef.current = '';
    setLiveInterimText('');
    if (!text) return;

    setLastRecognizedText(text);
    const activeSession = sessionIdRef.current;
    if (enabledRef.current && activeSession) {
      emitTranscriptUpdate(socketRef.current, {
        sessionId: activeSession,
        text,
        isFinal: true,
      });
      setSentBadge(true);
    }

    const entry: MobileTranscript = {
      id: `stt-${Date.now()}`,
      unicode: text,
      karthika: '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    await sendTranscriptToDesktop(entry);
    onCommittedRef.current?.();
  }, []);

  const emitInterimUtterance = useCallback((rawText: string) => {
    const text = rawText.trim();
    if (!text || text === currentPartialRef.current) return;

    currentPartialRef.current = text;
    setLiveInterimText(text);
    const activeSession = sessionIdRef.current;
    if (enabledRef.current && activeSession) {
      emitTranscriptUpdate(socketRef.current, {
        sessionId: activeSession,
        text,
        isFinal: false,
      });
    }
  }, []);

  const stopMic = useCallback(async () => {
    micActiveRef.current = false;
    clearRestartTimer();
    stopMeterTimer();
    setIsRecording(false);
    setLevels(IDLE_AUDIO_LEVELS);

    const trailingPartial = currentPartialRef.current;
    if (trailingPartial) {
      await commitFinalUtterance(trailingPartial);
    } else {
      currentPartialRef.current = '';
      setLiveInterimText('');
    }

    if (Capacitor.isNativePlatform()) {
      await SpeechRecognition.stop().catch(() => {});
      await removeNativeListeners();
    } else if (webRecognitionRef.current) {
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

    const activeSession = sessionIdRef.current;
    if (enabledRef.current && activeSession) {
      emitVoiceStatus(socketRef.current, { sessionId: activeSession, active: false });
    }
  }, [clearRestartTimer, commitFinalUtterance, removeNativeListeners, stopMeterTimer]);

  const startNativeRecognitionCycle = useCallback(async () => {
    if (!micActiveRef.current || fatalErrorRef.current) return;

    try {
      await SpeechRecognition.start({
        language: MALAYALAM_LOCALE,
        partialResults: true,
        popup: false,
        useOnDeviceRecognition: useOnDeviceRef.current,
      });
    } catch (error) {
      const message = formatErrorMessage(error, '');
      if (useOnDeviceRef.current && !message.toLowerCase().includes('already running')) {
        useOnDeviceRef.current = false;
        try {
          await SpeechRecognition.start({
            language: MALAYALAM_LOCALE,
            partialResults: true,
            popup: false,
            useOnDeviceRecognition: false,
          });
          return;
        } catch (fallbackError) {
          if (!formatErrorMessage(fallbackError, '').toLowerCase().includes('already running')) {
            setErrorMessage(
              formatErrorMessage(fallbackError, 'Unable to start Malayalam speech recognition.'),
            );
            await stopMic();
          }
          return;
        }
      }

      if (message.toLowerCase().includes('already running')) return;
      setErrorMessage(formatErrorMessage(error, 'Unable to start Malayalam speech recognition.'));
      await stopMic();
    }
  }, [stopMic]);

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

    setErrorMessage(null);
    setSentBadge(false);
    setElapsed(0);
    fatalErrorRef.current = false;
    currentPartialRef.current = '';
    setLiveInterimText('');

    if (!Capacitor.isNativePlatform()) {
      micActiveRef.current = true;
      setIsRecording(true);
      const started = startWebSpeechFallback();
      if (started && enabledRef.current && sessionIdRef.current) {
        emitVoiceStatus(socketRef.current, { sessionId: sessionIdRef.current, active: true });
      }
      return;
    }

    try {
      const availability = await SpeechRecognition.available();
      setSpeechAvailable(availability.available);
      if (!availability.available) {
        setErrorMessage(
          'Speech recognition service is unavailable on this device. Install Google Speech Services to continue.',
        );
        return;
      }

      const permission = await SpeechRecognition.requestPermissions();
      if (permission.speechRecognition !== 'granted') {
        setErrorMessage('Microphone permission is required for Malayalam speech streaming.');
        return;
      }

      const onDevice = await SpeechRecognition.isOnDeviceRecognitionAvailable({
        language: MALAYALAM_LOCALE,
      }).catch(() => ({ available: false }));
      useOnDeviceRef.current = onDevice.available;

      await removeNativeListeners();

      const partialHandle = await SpeechRecognition.addListener('partialResults', (event) => {
        if (!micActiveRef.current) return;
        const spoken = event.matches?.[0]?.trim() ?? '';
        if (spoken) {
          emitInterimUtterance(spoken);
        }
      });

      const levelHandle = await SpeechRecognition.addListener('audioLevel', (event) => {
        if (!micActiveRef.current) return;
        setLevels(mapLevelToBars(event.level));
      });

      const errorHandle = await SpeechRecognition.addListener('error', (event) => {
        if (!micActiveRef.current) return;
        if (SILENCE_ERROR_CODES.has(event.code)) return;

        if (FATAL_ERROR_CODES.has(event.code)) {
          fatalErrorRef.current = true;
          setErrorMessage(event.message || 'Microphone speech recognition failed.');
          void stopMic();
        }
      });

      const stateHandle = await SpeechRecognition.addListener('listeningState', (event) => {
        const stopped = event.state === 'stopped' || event.status === 'stopped';
        if (!stopped) return;

        const pendingText = currentPartialRef.current;
        if (pendingText) {
          void commitFinalUtterance(pendingText);
        }

        if (!micActiveRef.current || fatalErrorRef.current) return;

        const delay =
          event.errorCode === 'RECOGNIZER_BUSY' ? BUSY_RETRY_DELAY_MS : RESTART_DELAY_MS;
        clearRestartTimer();
        restartTimerRef.current = window.setTimeout(() => {
          void startNativeRecognitionCycle();
        }, delay);
      });

      nativeListenersRef.current = [partialHandle, levelHandle, errorHandle, stateHandle];
      micActiveRef.current = true;
      setIsRecording(true);

      if (enabledRef.current && sessionIdRef.current) {
        emitVoiceStatus(socketRef.current, { sessionId: sessionIdRef.current, active: true });
      }

      await startNativeRecognitionCycle();
    } catch (error) {
      setErrorMessage(
        formatErrorMessage(error, 'Unable to initialize mobile speech recognition.'),
      );
      await stopMic();
    }
  }, [
    clearRestartTimer,
    commitFinalUtterance,
    emitInterimUtterance,
    removeNativeListeners,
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

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  useEffect(() => {
    if (!isRecording) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRecording]);

  useEffect(() => {
    if (!enabled || !sessionId.trim()) {
      setIsSocketConnected(false);
      socketRef.current?.disconnect();
      socketRef.current = null;
      return;
    }

    const socket = createRelaySocket();
    socketRef.current = socket;

    const handleConnect = () => {
      setIsSocketConnected(true);
      joinRelaySession(socket, sessionIdRef.current);
      if (micActiveRef.current) {
        emitVoiceStatus(socket, { sessionId: sessionIdRef.current, active: true });
      }
    };

    const handleDisconnect = () => {
      setIsSocketConnected(false);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.connect();

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      if (micActiveRef.current && sessionIdRef.current) {
        emitVoiceStatus(socket, { sessionId: sessionIdRef.current, active: false });
      }
      socket.disconnect();
      if (socketRef.current === socket) {
        socketRef.current = null;
      }
      setIsSocketConnected(false);
    };
  }, [enabled, sessionId]);

  useEffect(() => {
    return () => {
      void stopMic();
    };
  }, [stopMic]);

  const currentPhrase = useMemo<MobileTranscript>(
    () => ({
      id: isRecording ? 'live-stream' : 'last-recognized',
      unicode: liveInterimText || lastRecognizedText,
      karthika: '',
      timestamp: 'Just now',
    }),
    [isRecording, lastRecognizedText, liveInterimText],
  );

  return {
    isRecording,
    isSocketConnected,
    speechAvailable,
    errorMessage,
    liveInterimText,
    lastRecognizedText,
    elapsed,
    levels,
    sentBadge,
    currentPhrase,
    toggleMic,
    startMic,
    stopMic,
    sendCurrentPhrase,
    clearError,
  };
}
