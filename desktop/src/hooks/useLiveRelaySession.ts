import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import {
  clearLiveDraft,
  clearSavedSessionId,
  getAutoCopy,
  getLegacyCopyMode,
  getLiveDraft,
  getSavedSessionId,
  saveLiveDraft,
  saveSessionId,
  setAutoCopy as persistAutoCopy,
  setLegacyCopyMode,
} from '../lib/bridge';
import {
  createDesktopRelaySocket,
  createPairingSession,
  emitTranscriptSave,
  leaveRelaySession,
  SOCKET_EVENTS,
  type DeviceConnectionBroadcast,
  type TranscriptUpdateBroadcast,
  type VoiceStatusBroadcast,
} from '../services/socketClient';
import {
  createSavedTranscript,
  parseSavedTranscriptPayload,
  type SavedTranscript,
} from '../storage/transcriptDb';
import {
  convertUnicodeToMlttKarthika,
  formatTranscriptOutput,
  hasMlttKarthikaConverter,
  type MlttKarthikaConverter,
  type TranscriptOutputEncoding,
} from '../utils/mlttKarthikaConverter';
import { useCopyFeedback } from './useCopyFeedback';
import { useTransientState } from './useTransientState';

interface UseLiveRelaySessionOptions {
  enabled: boolean;
  karthikaConverter?: MlttKarthikaConverter;
  onSaveToHistory: (entry: SavedTranscript) => Promise<void> | void;
}

function getHydratedDraftText(): string {
  const draft = getLiveDraft();
  return [draft.committedText.trim(), draft.interimText.trim()].filter(Boolean).join(' ');
}

export function useLiveRelaySession({
  enabled,
  karthikaConverter,
  onSaveToHistory,
}: UseLiveRelaySessionOptions) {
  const [sessionId, setSessionId] = useState<string>(() => getSavedSessionId() ?? '');
  const [committedText, setCommittedText] = useState(() => getHydratedDraftText());
  const [interimText, setInterimText] = useState('');
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [isMobileConnected, setIsMobileConnected] = useState(false);
  const [isMobileActive, setIsMobileActive] = useState(false);
  const [outputEncoding, setOutputEncoding] = useState<TranscriptOutputEncoding>(() =>
    getLegacyCopyMode() ? 'karthika' : 'unicode',
  );
  const [autoCopy, setAutoCopyState] = useState(() => getAutoCopy());

  const { copiedKey, copy } = useCopyFeedback<'active' | 'unicode' | 'karthika' | 'code'>(1600);
  const { value: savedBadge, trigger: triggerSaved } = useTransientState<boolean>(1500);

  const socketRef = useRef<Socket | null>(null);
  const sessionIdRef = useRef(sessionId);
  const autoCopyRef = useRef(autoCopy);
  const outputEncodingRef = useRef(outputEncoding);
  const karthikaConverterRef = useRef(karthikaConverter);
  const committedTextRef = useRef(committedText);
  const onSaveToHistoryRef = useRef(onSaveToHistory);

  useEffect(() => {
    sessionIdRef.current = sessionId;
    autoCopyRef.current = autoCopy;
    outputEncodingRef.current = outputEncoding;
    karthikaConverterRef.current = karthikaConverter;
    committedTextRef.current = committedText;
    onSaveToHistoryRef.current = onSaveToHistory;
  }, [
    autoCopy,
    committedText,
    karthikaConverter,
    onSaveToHistory,
    outputEncoding,
    sessionId,
  ]);

  useEffect(() => {
    saveLiveDraft(committedText, interimText);
  }, [committedText, interimText]);

  useEffect(() => {
    if (!enabled) {
      setIsSocketConnected(false);
      setIsMobileConnected(false);
      setIsMobileActive(false);
      socketRef.current?.disconnect();
      socketRef.current = null;
      return;
    }

    const socket = createDesktopRelaySocket();
    socketRef.current = socket;

    const handleConnect = async () => {
      setIsSocketConnected(true);
      const saved = getSavedSessionId() ?? sessionIdRef.current;
      const nextSessionId = await createPairingSession(socket, saved);
      if (nextSessionId) {
        saveSessionId(nextSessionId);
        sessionIdRef.current = nextSessionId;
        setSessionId(nextSessionId);
      }
    };

    const handleDisconnect = () => {
      setIsSocketConnected(false);
      setIsMobileConnected(false);
      setIsMobileActive(false);
    };

    const handleDeviceConnected = (payload: DeviceConnectionBroadcast) => {
      if (payload?.role === 'mobile') {
        setIsMobileConnected(true);
      }
    };

    const handleDeviceDisconnected = (payload: DeviceConnectionBroadcast) => {
      if (payload?.role === 'mobile') {
        setIsMobileConnected(false);
        setIsMobileActive(false);
      }
    };

    const handleVoiceStatus = (payload: VoiceStatusBroadcast) => {
      const active = Boolean(payload?.active);
      setIsMobileActive(active);
      if (active) {
        setIsMobileConnected(true);
      }
    };

    const handleTranscriptUpdate = (payload: TranscriptUpdateBroadcast) => {
      if (!payload || typeof payload.text !== 'string') return;
      setIsMobileConnected(true);
      const chunk = payload.text.trim();

      if (payload.isFinal) {
        setInterimText('');
        if (!chunk) return;

        const nextCommitted = committedTextRef.current
          ? `${committedTextRef.current} ${chunk}`
          : chunk;
        committedTextRef.current = nextCommitted;
        setCommittedText(nextCommitted);

        if (autoCopyRef.current) {
          const formatted = formatTranscriptOutput(
            nextCommitted,
            outputEncodingRef.current,
            karthikaConverterRef.current,
          );
          void copy(formatted, 'active');
        }
        return;
      }

      setInterimText(payload.text);
    };

    const handleTranscriptSave = (rawPayload: unknown) => {
      const saved = parseSavedTranscriptPayload(rawPayload);
      if (!saved) return;
      setIsMobileConnected(true);
      void onSaveToHistoryRef.current(saved);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on(SOCKET_EVENTS.DEVICE_CONNECTED, handleDeviceConnected);
    socket.on(SOCKET_EVENTS.DEVICE_DISCONNECTED, handleDeviceDisconnected);
    socket.on(SOCKET_EVENTS.VOICE_STATUS, handleVoiceStatus);
    socket.on(SOCKET_EVENTS.TRANSCRIPT_UPDATE, handleTranscriptUpdate);
    socket.on(SOCKET_EVENTS.TRANSCRIPT_SAVE, handleTranscriptSave);
    socket.connect();

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off(SOCKET_EVENTS.DEVICE_CONNECTED, handleDeviceConnected);
      socket.off(SOCKET_EVENTS.DEVICE_DISCONNECTED, handleDeviceDisconnected);
      socket.off(SOCKET_EVENTS.VOICE_STATUS, handleVoiceStatus);
      socket.off(SOCKET_EVENTS.TRANSCRIPT_UPDATE, handleTranscriptUpdate);
      socket.off(SOCKET_EVENTS.TRANSCRIPT_SAVE, handleTranscriptSave);
      socket.disconnect();
      if (socketRef.current === socket) {
        socketRef.current = null;
      }
      setIsSocketConnected(false);
      setIsMobileConnected(false);
      setIsMobileActive(false);
    };
  }, [copy, enabled]);

  const regeneratePairingSession = useCallback(async () => {
    const previousId = sessionIdRef.current;
    clearSavedSessionId();
    setIsMobileConnected(false);
    setIsMobileActive(false);

    if (socketRef.current?.connected && previousId) {
      await leaveRelaySession(socketRef.current, previousId);
    }

    const nextId = await createPairingSession(socketRef.current, null);
    if (nextId) {
      saveSessionId(nextId);
      sessionIdRef.current = nextId;
      setSessionId(nextId);
    } else {
      sessionIdRef.current = '';
      setSessionId('');
    }
  }, []);

  const fullUnicodeText = useMemo(() => {
    const trimmedInterim = interimText.trim();
    if (!committedText) return trimmedInterim;
    if (!trimmedInterim) return committedText;
    return `${committedText} ${trimmedInterim}`;
  }, [committedText, interimText]);

  const displayKarthika = useMemo(
    () => convertUnicodeToMlttKarthika(fullUnicodeText, karthikaConverter),
    [fullUnicodeText, karthikaConverter],
  );

  const activeFormattedOutput = useMemo(
    () => formatTranscriptOutput(fullUnicodeText, outputEncoding, karthikaConverter),
    [fullUnicodeText, karthikaConverter, outputEncoding],
  );

  const handleToggleAutoCopy = useCallback((nextEnabled: boolean) => {
    setAutoCopyState(nextEnabled);
    persistAutoCopy(nextEnabled);
  }, []);

  const handleOutputEncodingChange = useCallback((next: TranscriptOutputEncoding) => {
    setOutputEncoding(next);
    setLegacyCopyMode(next === 'karthika');
  }, []);

  const handleCopyActive = useCallback(() => {
    void copy(activeFormattedOutput, 'active');
  }, [activeFormattedOutput, copy]);

  const handleCopyUnicode = useCallback(() => {
    void copy(fullUnicodeText, 'unicode');
  }, [copy, fullUnicodeText]);

  const handleCopyKarthika = useCallback(() => {
    void copy(displayKarthika, 'karthika');
  }, [copy, displayKarthika]);

  const handleCopySessionCode = useCallback(() => {
    if (!sessionIdRef.current) return;
    void copy(sessionIdRef.current, 'code');
  }, [copy]);

  const handleClear = useCallback(() => {
    committedTextRef.current = '';
    setCommittedText('');
    setInterimText('');
    clearLiveDraft();
  }, []);

  const handleLoadEntry = useCallback((entry: SavedTranscript) => {
    committedTextRef.current = entry.text;
    setCommittedText(entry.text);
    setInterimText('');
  }, []);

  const handleSave = useCallback(async () => {
    const textToSave = fullUnicodeText.trim();
    if (!textToSave) return;

    const saved = createSavedTranscript(textToSave);
    await onSaveToHistoryRef.current(saved);
    emitTranscriptSave(socketRef.current, sessionIdRef.current, saved);
    triggerSaved(true);
  }, [fullUnicodeText, triggerSaved]);

  return {
    sessionId,
    committedText,
    interimText,
    fullUnicodeText,
    displayKarthika,
    activeFormattedOutput,
    outputEncoding,
    hasCustomConverter: Boolean(karthikaConverter) || hasMlttKarthikaConverter(),
    isSocketConnected,
    isMobileConnected,
    isMobileActive,
    autoCopy,
    copiedKey,
    savedBadge,
    regeneratePairingSession,
    handleToggleAutoCopy,
    handleOutputEncodingChange,
    handleCopyActive,
    handleCopyUnicode,
    handleCopyKarthika,
    handleCopySessionCode,
    handleClear,
    handleLoadEntry,
    handleSave,
  };
}
