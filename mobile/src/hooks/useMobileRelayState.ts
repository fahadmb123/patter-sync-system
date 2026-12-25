// [hooks] Centralized persisted relay, sync mode, and transcript history state

import { useCallback, useState } from 'react';
import {
  deleteMobileHistoryItem,
  getAutoSend,
  getMobileHistory,
  getPairingState,
  getSyncMode,
  setAutoSend as persistAutoSend,
  setSyncMode as persistSyncMode,
  type PairingState,
} from '../lib/bridge';
import type { MobileTranscript, SyncMode } from '../lib/mockData';

/**
 * Manages persisted PatterSync mobile preferences and transcript history with stable callbacks.
 */
export function useMobileRelayState() {
  const [pairing, setPairing] = useState<PairingState>(() => getPairingState());
  const [syncMode, setSyncMode] = useState<SyncMode>(() => getSyncMode());
  const [autoSend, setAutoSend] = useState<boolean>(() => getAutoSend());
  const [history, setHistory] = useState<MobileTranscript[]>(() => getMobileHistory());

  const handleSyncModeChange = useCallback((mode: SyncMode) => {
    setSyncMode(mode);
    persistSyncMode(mode);
  }, []);

  const handleAutoSendChange = useCallback((enabled: boolean) => {
    setAutoSend(enabled);
    persistAutoSend(enabled);
  }, []);

  const refreshHistory = useCallback(() => {
    setHistory(getMobileHistory());
  }, []);

  const handleDeleteHistoryItem = useCallback((id: string) => {
    setHistory(deleteMobileHistoryItem(id));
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
    handleDeleteHistoryItem,
  };
}
