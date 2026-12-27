import { useCallback, useState } from 'react';
import type { AppRoute } from '../data/desktopConfig';
import {
  appendHistoryItem,
  clearHistoryItems,
  deleteHistoryItem,
  getHistory,
} from '../lib/bridge';
import type { TranscriptEntry } from '../lib/mockData';

export function useDesktopAppState() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>('live');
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
    history,
    setActiveRoute,
    handleSaveToHistory,
    handleDeleteHistoryItem,
    handleClearHistory,
  };
}
