import { useCallback, useState } from 'react';
import type { AppRoute } from '../data/desktopConfig';
import {
  appendHistoryItem,
  clearHistoryItems,
  deleteHistoryItem,
  getHistory,
  getPairingPin,
} from '../lib/bridge';
import type { TranscriptEntry } from '../lib/mockData';

export function useDesktopAppState() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>('live');
  const [pairingPin, setPairingPin] = useState(() => getPairingPin());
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

  return {
    activeRoute,
    pairingPin,
    history,
    setActiveRoute,
    setPairingPin,
    handleSaveToHistory,
    handleDeleteHistoryItem,
    handleClearHistory,
  };
}
