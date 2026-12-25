// [data] Shared navigation items, segmented tab configs, and helper formatters for desktop

import type { SegmentOption } from '../components/ui';

export type AppRoute = 'live' | 'history' | 'settings';
export type WorkspaceViewMode = 'split' | 'unicode' | 'karthika' | 'live';
export type HistoryFilter = 'with-karthika' | 'all';
export type CopyModeOption = 'karthika' | 'unicode';
export type AuthMode = 'signin' | 'signup';

export const DESKTOP_NAV_ITEMS: readonly { route: AppRoute; label: string; icon: string }[] = [
  { route: 'live', label: 'Live Relay', icon: 'mic' },
  { route: 'history', label: 'History', icon: 'schedule' },
  { route: 'settings', label: 'Settings', icon: 'tune' },
];

export const WORKSPACE_VIEW_OPTIONS: readonly SegmentOption<WorkspaceViewMode>[] = [
  { id: 'split', label: 'Split View' },
  { id: 'unicode', label: 'Unicode' },
  { id: 'karthika', label: 'ML-TT' },
  { id: 'live', label: 'Gemini Live' },
];

export const HISTORY_VIEW_OPTIONS: readonly SegmentOption<HistoryFilter>[] = [
  { id: 'with-karthika', label: 'Unicode + ML-TT' },
  { id: 'all', label: 'Unicode Only' },
];

export const DEFAULT_OUTPUT_OPTIONS: readonly SegmentOption<CopyModeOption>[] = [
  { id: 'karthika', label: 'ML-TT Karthika (Word 2007)' },
  { id: 'unicode', label: 'Malayalam Unicode' },
];

export const AUTH_MODE_OPTIONS: readonly SegmentOption<AuthMode>[] = [
  { id: 'signin', label: 'Sign In' },
  { id: 'signup', label: 'Create Account' },
];

export function formatPairingPin(pin: string): string {
  const clean = pin.trim().padStart(6, '0').slice(0, 6);
  return `${clean.slice(0, 3)} ${clean.slice(3)}`;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}
