import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import {
  getAutoCopy,
  getLegacyCopyMode,
  setAutoCopy as persistAutoCopy,
  setLegacyCopyMode,
} from '../lib/bridge';
import type { TranscriptEntry } from '../lib/mockData';
import {
  createDesktopRelaySocket,
  joinRelaySession,
  SOCKET_EVENTS,
  type TranscriptUpdateBroadcast,
  type VoiceStatusBroadcast,
} from '../services/socketClient';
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
  sessionId: string;
  enabled: boolean;
  karthikaConverter?: MlttKarthikaConverter;
  onSaveToHistory: (entry: TranscriptEntry) => void;
}

export function useLiveRelaySession({
  sessionId,
  enabled,
  karthikaConverter,
  onSaveToHistory,
}: UseLiveRelaySessionOptions) {
  const [committedText, setCommittedText] = useState('');
  const [interimText, setInterimText] = useState('');
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [isMobileActive, setIsMobileActive] = useState(false);
  const [outputEncoding, setOutputEncoding] = useState<TranscriptOutputEncoding>(() =>
    getLegacyCopyMode() ? 'karthika' : 'unicode',
  );
  const [autoCopy, setAutoCopyState] = useState(() => getAutoCopy());

  const { copiedKey, copy } = useCopyFeedback<'active' | 'unicode' | 'karthika'>(1600);
  const { value: savedBadge, trigger: triggerSaved } = useTransientState<boolean>(1500);

  const socketRef = useRef<Socket | null>(null);
  const sessionIdRef = useRef(sessionId);
  const autoCopyRef = useRef(autoCopy);
  const outputEncodingRef = useRef(outputEncoding);
  const karthikaConverterRef = useRef(karthikaConverter);
  const committedTextRef = useRef(committedText);

  useEffect(() => {
    sessionIdRef.current = sessionId;
    autoCopyRef.current = autoCopy;
    outputEncodingRef.current = outputEncoding;
    karthikaConverterRef.current = karthikaConverter;
    committedTextRef.current = committedText;
  }, [autoCopy, committedText, karthikaConverter, outputEncoding, sessionId]);

  useEffect(() => {
    if (!enabled || !sessionId.trim()) {
      setIsSocketConnected(false);
      setIsMobileActive(false);
      socketRef.current?.disconnect();
      socketRef.current = null;
      return;
    }

    const socket = createDesktopRelaySocket();
    socketRef.current = socket;

    const handleConnect = () => {
      setIsSocketConnected(true);
      joinRelaySession(socket, sessionIdRef.current);
    };

    const handleDisconnect = () => {
      setIsSocketConnected(false);
      setIsMobileActive(false);
    };

    const handleVoiceStatus = (payload: VoiceStatusBroadcast) => {
      setIsMobileActive(Boolean(payload?.active));
    };

    const handleTranscriptUpdate = (payload: TranscriptUpdateBroadcast) => {
      if (!payload || typeof payload.text !== 'string') return;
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

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on(SOCKET_EVENTS.VOICE_STATUS, handleVoiceStatus);
    socket.on(SOCKET_EVENTS.TRANSCRIPT_UPDATE, handleTranscriptUpdate);
    socket.connect();

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off(SOCKET_EVENTS.VOICE_STATUS, handleVoiceStatus);
      socket.off(SOCKET_EVENTS.TRANSCRIPT_UPDATE, handleTranscriptUpdate);
      socket.disconnect();
      if (socketRef.current === socket) {
        socketRef.current = null;
      }
      setIsSocketConnected(false);
      setIsMobileActive(false);
    };
  }, [copy, enabled, sessionId]);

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

  const handleClear = useCallback(() => {
    committedTextRef.current = '';
    setCommittedText('');
    setInterimText('');
  }, []);

  const handleLoadEntry = useCallback((entry: TranscriptEntry) => {
    committedTextRef.current = entry.unicode;
    setCommittedText(entry.unicode);
    setInterimText('');
  }, []);

  const handleSave = useCallback(() => {
    const textToSave = fullUnicodeText.trim();
    if (!textToSave) return;

    onSaveToHistory({
      id: `live-${Date.now()}`,
      unicode: textToSave,
      karthika: displayKarthika,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    triggerSaved(true);
  }, [displayKarthika, fullUnicodeText, onSaveToHistory, triggerSaved]);

  return {
    committedText,
    interimText,
    fullUnicodeText,
    displayKarthika,
    activeFormattedOutput,
    outputEncoding,
    hasCustomConverter: Boolean(karthikaConverter) || hasMlttKarthikaConverter(),
    isSocketConnected,
    isMobileActive,
    autoCopy,
    copiedKey,
    savedBadge,
    handleToggleAutoCopy,
    handleOutputEncodingChange,
    handleCopyActive,
    handleCopyUnicode,
    handleCopyKarthika,
    handleClear,
    handleLoadEntry,
    handleSave,
  };
}
