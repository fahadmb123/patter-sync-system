// [hooks] Live relay simulation, clipboard auto-copy, and sample phrase controls

import { useCallback, useEffect, useState } from 'react';
import type { WorkspaceViewMode } from '../data/desktopConfig';
import {
  getAutoCopy,
  getLegacyCopyMode,
  setAutoCopy as persistAutoCopy,
} from '../lib/bridge';
import { MOCK_LIVE_PHRASES, type TranscriptEntry } from '../lib/mockData';
import { useCopyFeedback } from './useCopyFeedback';
import { useTransientState } from './useTransientState';

interface UseLiveRelaySessionOptions {
  activeEntry: TranscriptEntry;
  viewMode: WorkspaceViewMode;
  onSelectEntry: (entry: TranscriptEntry) => void;
  onSaveToHistory: (entry: TranscriptEntry) => void;
}

/**
 * Encapsulates live phrase streaming, clear/restore toggles, save action, and clipboard feedback.
 */
export function useLiveRelaySession({
  activeEntry,
  viewMode,
  onSelectEntry,
  onSaveToHistory,
}: UseLiveRelaySessionOptions) {
  const [listening, setListening] = useState(true);
  const [autoCopy, setAutoCopyState] = useState(() => getAutoCopy());
  const [sampleIndex, setSampleIndex] = useState(0);
  const [cleared, setCleared] = useState(false);

  const { copiedKey, copy } = useCopyFeedback<'unicode' | 'karthika'>(1600);
  const { value: savedBadge, trigger: triggerSaved } = useTransientState<boolean>(1500);

  useEffect(() => {
    if (!listening) return;
    const timer = window.setInterval(() => {
      setSampleIndex((prev) => {
        const nextIdx = (prev + 1) % MOCK_LIVE_PHRASES.length;
        onSelectEntry(MOCK_LIVE_PHRASES[nextIdx]);
        setCleared(false);
        return nextIdx;
      });
    }, 6500);
    return () => window.clearInterval(timer);
  }, [listening, onSelectEntry]);

  const displayUnicode = cleared ? '' : activeEntry.unicode;
  const displayKarthika = cleared ? '' : activeEntry.karthika;

  const toggleListening = useCallback(() => {
    setListening((prev) => !prev);
  }, []);

  const toggleCleared = useCallback(() => {
    setCleared((prev) => !prev);
  }, []);

  const handleToggleAutoCopy = useCallback((enabled: boolean) => {
    setAutoCopyState(enabled);
    persistAutoCopy(enabled);
  }, []);

  const handleCopyUnicode = useCallback(() => {
    void copy(displayUnicode, 'unicode');
  }, [copy, displayUnicode]);

  const handleCopyKarthika = useCallback(() => {
    void copy(displayKarthika, 'karthika');
  }, [copy, displayKarthika]);

  const handlePrimaryCopy = useCallback(() => {
    const preferLegacy = getLegacyCopyMode();
    if (preferLegacy && viewMode !== 'unicode') {
      handleCopyKarthika();
    } else {
      handleCopyUnicode();
    }
  }, [handleCopyKarthika, handleCopyUnicode, viewMode]);

  const handleCycleSample = useCallback(() => {
    const nextIdx = (sampleIndex + 1) % MOCK_LIVE_PHRASES.length;
    setSampleIndex(nextIdx);
    onSelectEntry(MOCK_LIVE_PHRASES[nextIdx]);
    setCleared(false);
  }, [onSelectEntry, sampleIndex]);

  const handleSave = useCallback(() => {
    if (!displayUnicode.trim()) return;
    onSaveToHistory({
      id: `live-${Date.now()}`,
      unicode: displayUnicode,
      karthika: displayKarthika,
      timestamp: 'Just now',
    });
    triggerSaved(true);
  }, [displayKarthika, displayUnicode, onSaveToHistory, triggerSaved]);

  return {
    listening,
    autoCopy,
    cleared,
    displayUnicode,
    displayKarthika,
    copiedKey,
    savedBadge,
    toggleListening,
    toggleCleared,
    handleToggleAutoCopy,
    handleCopyUnicode,
    handleCopyKarthika,
    handlePrimaryCopy,
    handleCycleSample,
    handleSave,
  };
}
