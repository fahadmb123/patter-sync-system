// [hooks] Centralized desktop routing, auth session, pairing PIN, and history state

import { useCallback, useState } from 'react';
import type { AppRoute } from '../data/desktopConfig';
import {
  appendHistoryItem,
  clearHistoryItems,
  deleteHistoryItem,
  getHistory,
  getPairingPin,
} from '../lib/bridge';
import { LIVE_MOCK_TRANSCRIPT, type TranscriptEntry } from '../lib/mockData';

/**
 * Manages persisted desktop application state with referentially stable action handlers.
 */
export function useDesktopAppState() {
  const [authenticated, setAuthenticated] = useState(true);
  const [activeRoute, setActiveRoute] = useState<AppRoute>('live');
  const [pairingPin, setPairingPin] = useState(() => getPairingPin());
  const [activeEntry, setActiveEntry] = useState<TranscriptEntry>(LIVE_MOCK_TRANSCRIPT);
  const [history, setHistory] = useState<TranscriptEntry[]>(() => getHistory());

  const handleSaveToHistory = useCallback((entry: TranscriptEntry) => {
    setHistory(appendHistoryItem(entry));
  }, []);

  const handleDeleteHistoryItem = useCallback((id: string) => {
    setHistory(deleteHistoryItem(id));
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory(clearHistoryItems());
  }, []);

  const handleLoadToLive = useCallback((entry: TranscriptEntry) => {
    setActiveEntry(entry);
    setActiveRoute('live');
  }, []);

  const handleSignIn = useCallback(() => {
    setAuthenticated(true);
  }, []);

  const handleLogOut = useCallback(() => {
    setAuthenticated(false);
    setActiveRoute('live');
  }, []);

  return {
    authenticated,
    activeRoute,
    pairingPin,
    activeEntry,
    history,
    setActiveRoute,
    setPairingPin,
    setActiveEntry,
    handleSaveToHistory,
    handleDeleteHistoryItem,
    handleClearHistory,
    handleLoadToLive,
    handleSignIn,
    handleLogOut,
  };
}
