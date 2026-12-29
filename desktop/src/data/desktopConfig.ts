import type { SegmentOption } from '../components/ui';
import type { TranscriptOutputEncoding } from '../utils/mlttKarthikaConverter';

export type AppRoute = 'live' | 'history' | 'settings';
export type WorkspaceViewMode = 'live' | 'document' | 'split' | 'unicode' | 'karthika';
export type HistoryFilter = 'with-karthika' | 'all';
export type CopyModeOption = 'karthika' | 'unicode';

export const DESKTOP_NAV_ITEMS: readonly { route: AppRoute; label: string; icon: string }[] = [
  { route: 'live', label: 'Live Relay', icon: 'mic' },
  { route: 'history', label: 'History', icon: 'schedule' },
  { route: 'settings', label: 'Settings', icon: 'tune' },
];

export const WORKSPACE_VIEW_OPTIONS: readonly SegmentOption<WorkspaceViewMode>[] = [
  { id: 'live', label: 'Live' },
  { id: 'document', label: 'Word Doc' },
  { id: 'split', label: 'Split View' },
  { id: 'unicode', label: 'Unicode' },
  { id: 'karthika', label: 'ML-TT' },
];

export const OUTPUT_ENCODING_OPTIONS: readonly SegmentOption<TranscriptOutputEncoding>[] = [
  { id: 'unicode', label: 'Unicode' },
  { id: 'karthika', label: 'ML-TT Karthika' },
];

export const HISTORY_VIEW_OPTIONS: readonly SegmentOption<HistoryFilter>[] = [
  { id: 'with-karthika', label: 'Unicode + ML-TT' },
  { id: 'all', label: 'Unicode Only' },
];

export const DEFAULT_OUTPUT_OPTIONS: readonly SegmentOption<CopyModeOption>[] = [
  { id: 'karthika', label: 'ML-TT Karthika (Word 2007)' },
  { id: 'unicode', label: 'Malayalam Unicode' },
];

export function formatPairingCode(code: string): string {
  const clean = code.trim().toUpperCase();
  if (!clean) return '------';
  return clean.slice(0, 6);
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}
