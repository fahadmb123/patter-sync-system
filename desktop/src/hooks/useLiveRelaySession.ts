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
  buildTranscriptTitle,
  parseSavedTranscriptPayload,
  type SaveTranscriptOptions,
  type SavedTranscript,
} from '../storage/transcriptDb';
import {
  buildMlttKarthikaClipboardPayload,
  convertUnicodeToMlttKarthika,
  formatTranscriptOutput,
  hasMlttKarthikaConverter,
  type MlttKarthikaConverter,
  type TranscriptOutputEncoding,
} from '../utils/mlttKarthikaConverter';
import { useCopyFeedback } from './useCopyFeedback';
import { useTransientState } from './useTransientState';

interface ActiveSessionMeta {
  id: string;
  createdAt: number;
}

const AUTO_SAVE_DEBOUNCE_MS = 1200;

interface UseLiveRelaySessionOptions {
  enabled: boolean;
  karthikaConverter?: MlttKarthikaConverter;
  onSaveToHistory: (
    entry: SavedTranscript,
    options?: SaveTranscriptOptions,
  ) => Promise<void> | void;
}

function createSessionMeta(): ActiveSessionMeta {
  const createdAt = Date.now();
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `tr-${createdAt}-${Math.random().toString(36).slice(2, 8)}`;
  return { id, createdAt };
}

function getInitialDraftState(): {
  committedText: string;
  sessionTitle: string;
  meta: ActiveSessionMeta | null;
} {
  const draft = getLiveDraft();
  const committedText = [draft.committedText.trim(), draft.interimText.trim()]
    .filter(Boolean)
    .join(' ');
  const sessionTitle = typeof draft.title === 'string' ? draft.title : '';
  if (!committedText) {
    return { committedText: '', sessionTitle, meta: null };
  }
  const meta =
    draft.id && draft.createdAt
      ? { id: draft.id, createdAt: draft.createdAt }
      : createSessionMeta();
  return { committedText, sessionTitle, meta };
}

export function useLiveRelaySession({
  enabled,
  karthikaConverter,
  onSaveToHistory,
}: UseLiveRelaySessionOptions) {
  const initialDraftRef = useRef<{
    committedText: string;
    sessionTitle: string;
    meta: ActiveSessionMeta | null;
  } | null>(null);
  if (initialDraftRef.current === null) {
    initialDraftRef.current = getInitialDraftState();
  }

  const [sessionId, setSessionId] = useState<string>(() => getSavedSessionId() ?? '');
  const [committedText, setCommittedText] = useState(() => initialDraftRef.current!.committedText);
  const [interimText, setInterimText] = useState('');
  const [sessionTitle, setSessionTitle] = useState(() => initialDraftRef.current!.sessionTitle);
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
  const interimTextRef = useRef(interimText);
  const sessionTitleRef = useRef(sessionTitle);
  const activeSessionMetaRef = useRef<ActiveSessionMeta | null>(initialDraftRef.current.meta);
  const lastAutoSyncedRef = useRef<string>('');
  const autoSaveTimerRef = useRef<number | null>(null);
  const onSaveToHistoryRef = useRef(onSaveToHistory);

  const clearScheduledAutoSave = useCallback(() => {
    if (autoSaveTimerRef.current !== null) {
      window.clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
  }, []);

  const ensureActiveSessionMeta = useCallback((): ActiveSessionMeta => {
    if (activeSessionMetaRef.current) {
      return activeSessionMetaRef.current;
    }
    const created = createSessionMeta();
    activeSessionMetaRef.current = created;
    return created;
  }, []);

  const flushTranscriptToStorage = useCallback(
    async (options: { includeInterim?: boolean; emitToMobile?: boolean } = {}) => {
      clearScheduledAutoSave();
      const baseCommitted = committedTextRef.current.trim();
      const baseInterim = options.includeInterim ? interimTextRef.current.trim() : '';
      const textToPersist = [baseCommitted, baseInterim].filter(Boolean).join(' ').trim();
      if (!textToPersist) return null;

      const meta = ensureActiveSessionMeta();
      const resolvedTitle =
        sessionTitleRef.current.trim() || buildTranscriptTitle(textToPersist, meta.createdAt);
      const signature = `${meta.id}|${meta.createdAt}|${resolvedTitle}|${textToPersist}`;
      const entry: SavedTranscript = {
        id: meta.id,
        title: resolvedTitle,
        text: textToPersist,
        createdAt: meta.createdAt,
      };

      if (lastAutoSyncedRef.current !== signature) {
        lastAutoSyncedRef.current = signature;
        saveLiveDraft(committedTextRef.current, interimTextRef.current, {
          ...meta,
          title: sessionTitleRef.current,
        });
        await onSaveToHistoryRef.current(entry, { overwrite: true });
      }

      if (options.emitToMobile) {
        emitTranscriptSave(socketRef.current, sessionIdRef.current, entry);
      }

      return entry;
    },
    [clearScheduledAutoSave, ensureActiveSessionMeta],
  );

  const flushTranscriptRef = useRef(flushTranscriptToStorage);

  useEffect(() => {
    sessionIdRef.current = sessionId;
    autoCopyRef.current = autoCopy;
    outputEncodingRef.current = outputEncoding;
    karthikaConverterRef.current = karthikaConverter;
    committedTextRef.current = committedText;
    interimTextRef.current = interimText;
    sessionTitleRef.current = sessionTitle;
    onSaveToHistoryRef.current = onSaveToHistory;
    flushTranscriptRef.current = flushTranscriptToStorage;
  }, [
    autoCopy,
    committedText,
    flushTranscriptToStorage,
    interimText,
    karthikaConverter,
    onSaveToHistory,
    outputEncoding,
    sessionId,
    sessionTitle,
  ]);

  useEffect(() => {
    const cleanCommitted = committedText.trim();
    const meta = cleanCommitted
      ? ensureActiveSessionMeta()
      : activeSessionMetaRef.current ?? undefined;
    saveLiveDraft(committedText, interimText, {
      ...meta,
      title: sessionTitle,
    });
  }, [committedText, ensureActiveSessionMeta, interimText, sessionTitle]);

  useEffect(() => {
    if (!enabled) {
      clearScheduledAutoSave();
      return;
    }

    const cleanCommitted = committedText.trim();
    if (!cleanCommitted) {
      clearScheduledAutoSave();
      return;
    }

    const meta = ensureActiveSessionMeta();
    const resolvedTitle =
      sessionTitle.trim() || buildTranscriptTitle(cleanCommitted, meta.createdAt);
    const signature = `${meta.id}|${meta.createdAt}|${resolvedTitle}|${cleanCommitted}`;
    if (lastAutoSyncedRef.current === signature) {
      return;
    }

    clearScheduledAutoSave();
    autoSaveTimerRef.current = window.setTimeout(() => {
      autoSaveTimerRef.current = null;
      void flushTranscriptToStorage();
    }, AUTO_SAVE_DEBOUNCE_MS);

    return () => {
      clearScheduledAutoSave();
    };
  }, [
    clearScheduledAutoSave,
    committedText,
    enabled,
    ensureActiveSessionMeta,
    flushTranscriptToStorage,
    sessionTitle,
  ]);

  useEffect(() => {
    if (!enabled) return;

    const handleBeforeUnload = () => {
      void flushTranscriptRef.current();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      void flushTranscriptRef.current();
    };
  }, [enabled]);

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
      } else {
        void flushTranscriptRef.current();
      }
    };

    const handleTranscriptUpdate = (payload: TranscriptUpdateBroadcast) => {
      if (!payload || typeof payload.text !== 'string') return;
      setIsMobileConnected(true);
      const chunk = payload.text.trim();
      console.info('[LiveRelay] Received transcript:update:', {
        isFinal: payload.isFinal,
        length: chunk.length,
        hasMalayalamScript: /[\u0D00-\u0D7F]/.test(chunk),
      });

      if (payload.isFinal) {
        setInterimText('');
        if (!chunk) return;

        const nextCommitted = committedTextRef.current
          ? `${committedTextRef.current} ${chunk}`
          : chunk;
        committedTextRef.current = nextCommitted;
        setCommittedText(nextCommitted);

        if (autoCopyRef.current) {
          if (outputEncodingRef.current === 'karthika') {
            const rich = buildMlttKarthikaClipboardPayload(
              nextCommitted,
              karthikaConverterRef.current,
            );
            void copy(rich.text, 'active', { html: rich.html, rtf: rich.rtf });
          } else {
            void copy(nextCommitted, 'active');
          }
        }
        return;
      }

      setInterimText(payload.text);
    };

    const handleTranscriptSave = (rawPayload: unknown) => {
      const saved = parseSavedTranscriptPayload(rawPayload);
      if (!saved) return;
      setIsMobileConnected(true);
      const cleanCurrent = committedTextRef.current.trim();
      const activeId = activeSessionMetaRef.current?.id;
      if ((activeId && activeId === saved.id) || (cleanCurrent && cleanCurrent === saved.text.trim())) {
        const adoptedMeta = { id: saved.id, createdAt: saved.createdAt };
        activeSessionMetaRef.current = adoptedMeta;
        sessionTitleRef.current = saved.title;
        setSessionTitle(saved.title);
        lastAutoSyncedRef.current = `${saved.id}|${saved.createdAt}|${saved.title}|${saved.text.trim()}`;
        saveLiveDraft(committedTextRef.current, interimTextRef.current, {
          ...adoptedMeta,
          title: saved.title,
        });
      }
      void onSaveToHistoryRef.current(saved, {
        overwrite: true,
        mergeMatchingText: true,
      });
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
    if (outputEncoding === 'karthika') {
      const rich = buildMlttKarthikaClipboardPayload(fullUnicodeText, karthikaConverter);
      void copy(rich.text, 'active', { html: rich.html, rtf: rich.rtf });
      return;
    }
    void copy(activeFormattedOutput, 'active');
  }, [activeFormattedOutput, copy, fullUnicodeText, karthikaConverter, outputEncoding]);

  const handleCopyUnicode = useCallback(() => {
    void copy(fullUnicodeText, 'unicode');
  }, [copy, fullUnicodeText]);

  const handleCopyKarthika = useCallback(() => {
    const rich = buildMlttKarthikaClipboardPayload(fullUnicodeText, karthikaConverter);
    void copy(rich.text, 'karthika', { html: rich.html, rtf: rich.rtf });
  }, [copy, fullUnicodeText, karthikaConverter]);

  const handleCopySessionCode = useCallback(() => {
    if (!sessionIdRef.current) return;
    void copy(sessionIdRef.current, 'code');
  }, [copy]);

  const handleTitleChange = useCallback((nextTitle: string) => {
    const clipped = nextTitle.slice(0, 120);
    sessionTitleRef.current = clipped;
    setSessionTitle(clipped);
  }, []);

  const handleClear = useCallback(() => {
    clearScheduledAutoSave();
    activeSessionMetaRef.current = null;
    lastAutoSyncedRef.current = '';
    committedTextRef.current = '';
    interimTextRef.current = '';
    sessionTitleRef.current = '';
    setCommittedText('');
    setInterimText('');
    setSessionTitle('');
    clearLiveDraft();
  }, [clearScheduledAutoSave]);

  const handleLoadEntry = useCallback(
    (entry: SavedTranscript) => {
      clearScheduledAutoSave();
      const entryMeta = { id: entry.id, createdAt: entry.createdAt };
      activeSessionMetaRef.current = entryMeta;
      lastAutoSyncedRef.current = `${entry.id}|${entry.createdAt}|${entry.title}|${entry.text.trim()}`;
      committedTextRef.current = entry.text;
      interimTextRef.current = '';
      sessionTitleRef.current = entry.title;
      setCommittedText(entry.text);
      setInterimText('');
      setSessionTitle(entry.title);
      saveLiveDraft(entry.text, '', { ...entryMeta, title: entry.title });
    },
    [clearScheduledAutoSave],
  );

  const handleSave = useCallback(async () => {
    const saved = await flushTranscriptToStorage({
      includeInterim: true,
      emitToMobile: true,
    });
    if (!saved) return;
    triggerSaved(true);
  }, [flushTranscriptToStorage, triggerSaved]);

  const syncSavedEntry = useCallback((entry: SavedTranscript) => {
    if (activeSessionMetaRef.current?.id === entry.id) {
      sessionTitleRef.current = entry.title;
      setSessionTitle(entry.title);
      lastAutoSyncedRef.current = `${entry.id}|${entry.createdAt}|${entry.title}|${entry.text.trim()}`;
      saveLiveDraft(committedTextRef.current, interimTextRef.current, {
        ...activeSessionMetaRef.current,
        title: entry.title,
      });
    }
    emitTranscriptSave(socketRef.current, sessionIdRef.current, entry);
  }, []);

  return {
    sessionId,
    committedText,
    interimText,
    sessionTitle,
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
    handleTitleChange,
    handleCopyActive,
    handleCopyUnicode,
    handleCopyKarthika,
    handleCopySessionCode,
    handleClear,
    handleLoadEntry,
    handleSave,
    syncSavedEntry,
  };
}
