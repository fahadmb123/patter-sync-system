import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { SpeechRecognition } from '@capgo/capacitor-speech-recognition';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import {
  clearMobileSessionId,
  extractPairingCode,
  getSavedMobileSessionId,
  IDLE_AUDIO_LEVELS,
  LEVEL_BAR_COUNT,
  saveMobileSessionId,
  sendTranscriptToDesktop,
  subscribeAuthResume,
} from '../lib/bridge';
import type { MobileTranscript } from '../lib/mockData';
import {
  createRelaySocket,
  emitTranscriptUpdate,
  emitVoiceStatus,
  joinRelaySession,
  leaveRelaySession,
  SOCKET_EVENTS,
  type DeviceConnectionBroadcast,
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
  enabled: boolean;
  onCommitted?: () => void;
}

export type PairResult =
  | { ok: true; sessionId: string }
  | { ok: false; error: string };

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
  enabled,
  onCommitted,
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
  const [lastRecognizedText, setLastRecognizedText] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [levels, setLevels] = useState<readonly number[]>(IDLE_AUDIO_LEVELS);
  const [sentBadge, setSentBadge] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const pairedSessionIdRef = useRef(pairedSessionId);
  const isSessionJoinedRef = useRef(isSessionJoined);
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
    pairedSessionIdRef.current = pairedSessionId;
    isSessionJoinedRef.current = isSessionJoined;
    enabledRef.current = enabled;
    onCommittedRef.current = onCommitted;
  }, [enabled, isSessionJoined, onCommitted, pairedSessionId]);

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

      setLastRecognizedText(text);
      if (canTransmitToRoom()) {
        emitTranscriptUpdate(socketRef.current, {
          sessionId: pairedSessionIdRef.current,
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
    },
    [canTransmitToRoom],
  );

  const emitInterimUtterance = useCallback(
    (rawText: string) => {
      const text = rawText.trim();
      if (!text || text === currentPartialRef.current) return;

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

    if (canTransmitToRoom()) {
      emitVoiceStatus(socketRef.current, {
        sessionId: pairedSessionIdRef.current,
        active: false,
      });
    }
  }, [
    canTransmitToRoom,
    clearRestartTimer,
    commitFinalUtterance,
    removeNativeListeners,
    stopMeterTimer,
  ]);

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
      if (started && canTransmitToRoom()) {
        emitVoiceStatus(socketRef.current, {
          sessionId: pairedSessionIdRef.current,
          active: true,
        });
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

      if (canTransmitToRoom()) {
        emitVoiceStatus(socketRef.current, {
          sessionId: pairedSessionIdRef.current,
          active: true,
        });
      }

      await startNativeRecognitionCycle();
    } catch (error) {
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
        const message = 'Unable to connect to PatterSync server. Check LAN/Wi-Fi connection.';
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

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on(SOCKET_EVENTS.DEVICE_CONNECTED, handleDeviceConnected);
    socket.on(SOCKET_EVENTS.DEVICE_DISCONNECTED, handleDeviceDisconnected);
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
    pairedSessionId,
    isSessionJoined,
    isLaptopConnected,
    isSocketConnected,
    pairingError,
    isRecording,
    speechAvailable,
    errorMessage,
    liveInterimText,
    lastRecognizedText,
    elapsed,
    levels,
    sentBadge,
    currentPhrase,
    pairWithCode,
    unpairSession,
    toggleMic,
    startMic,
    stopMic,
    sendCurrentPhrase,
    clearError,
  };
}
