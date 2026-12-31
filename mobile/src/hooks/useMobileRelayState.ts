import { useCallback, useEffect, useState } from 'react';
import {
  getAutoSend,
  getPairingState,
  getSyncMode,
  setAutoSend as persistAutoSend,
  setSyncMode as persistSyncMode,
  type PairingState,
} from '../lib/bridge';
import type { SyncMode } from '../lib/mockData';
import {
  clearTranscriptRecords,
  deleteTranscriptRecord,
  listSavedTranscripts,
  renameTranscriptRecord,
  saveTranscriptRecord,
  type SavedTranscript,
} from '../storage/transcriptDb';

export function useMobileRelayState() {
  const [pairing, setPairing] = useState<PairingState>(() => getPairingState());
  const [syncMode, setSyncMode] = useState<SyncMode>(() => getSyncMode());
  const [autoSend, setAutoSend] = useState<boolean>(() => getAutoSend());
  const [history, setHistory] = useState<SavedTranscript[]>([]);

  useEffect(() => {
    let mounted = true;
    void listSavedTranscripts().then((entries) => {
      if (mounted) {
        setHistory(entries);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSyncModeChange = useCallback((mode: SyncMode) => {
    setSyncMode(mode);
    persistSyncMode(mode);
  }, []);

  const handleAutoSendChange = useCallback((enabled: boolean) => {
    setAutoSend(enabled);
    persistAutoSend(enabled);
  }, []);

  const refreshHistory = useCallback(async () => {
    const entries = await listSavedTranscripts();
    setHistory(entries);
  }, []);

  const handleSaveToHistory = useCallback(async (entry: SavedTranscript) => {
    const next = await saveTranscriptRecord(entry);
    setHistory(next);
  }, []);

  const handleRenameHistoryItem = useCallback(
    async (id: string, nextTitle: string): Promise<SavedTranscript | null> => {
      const { entries, updated } = await renameTranscriptRecord(id, nextTitle);
      setHistory(entries);
      return updated;
    },
    [],
  );

  const handleDeleteHistoryItem = useCallback(async (id: string) => {
    const next = await deleteTranscriptRecord(id);
    setHistory(next);
  }, []);

  const handleClearHistory = useCallback(async () => {
    const next = await clearTranscriptRecords();
    setHistory(next);
  }, []);

  return {
    pairing,
    setPairing,
    syncMode,
    autoSend,
    history,
    handleSyncModeChange,
    handleAutoSendChange,
    refreshHistory,
    handleSaveToHistory,
    handleRenameHistoryItem,
    handleDeleteHistoryItem,
    handleClearHistory,
  };
}
