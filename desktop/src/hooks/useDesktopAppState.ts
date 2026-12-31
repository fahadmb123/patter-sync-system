import { useCallback, useEffect, useState } from 'react';
import type { AppRoute } from '../data/desktopConfig';
import {
  clearTranscriptRecords,
  deleteTranscriptRecord,
  listSavedTranscripts,
  renameTranscriptRecord,
  saveTranscriptRecord,
  syncTranscriptFolderBackups,
  type SaveTranscriptOptions,
  type SavedTranscript,
} from '../storage/transcriptDb';

export function useDesktopAppState() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>('live');
  const [history, setHistory] = useState<SavedTranscript[]>([]);

  useEffect(() => {
    let mounted = true;
    void listSavedTranscripts().then((entries) => {
      if (!mounted) return;
      setHistory(entries);
      if (entries.length > 0) {
        void syncTranscriptFolderBackups(entries);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSaveToHistory = useCallback(
    async (entry: SavedTranscript, options?: SaveTranscriptOptions) => {
      const next = await saveTranscriptRecord(entry, options);
      setHistory(next);
    },
    [],
  );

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
    activeRoute,
    history,
    setActiveRoute,
    handleSaveToHistory,
    handleRenameHistoryItem,
    handleDeleteHistoryItem,
    handleClearHistory,
  };
}
