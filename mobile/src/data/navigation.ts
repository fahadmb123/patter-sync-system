// [data] Shared mobile navigation tabs and sync mode metadata

import type { SegmentOption } from '../components/ui';
import type { SyncMode } from '../lib/mockData';

export type MobileTab = 'speak' | 'pair' | 'history' | 'settings';

export interface MobileNavItem {
  tab: MobileTab;
  dockLabel: string;
  sidebarLabel: string;
  icon: string;
}

export interface SyncModeOption {
  id: SyncMode;
  shortLabel: string;
  badgeLabel: string;
  historySubtitle: string;
}

/** Single source of truth for bottom dock and sidebar navigation items. */
export const MOBILE_NAV_ITEMS: readonly MobileNavItem[] = [
  { tab: 'speak', dockLabel: 'Speak', sidebarLabel: 'Speak', icon: 'mic' },
  { tab: 'pair', dockLabel: 'Pair', sidebarLabel: 'Pair Desktop', icon: 'qr_code_2' },
  { tab: 'history', dockLabel: 'History', sidebarLabel: 'History', icon: 'schedule' },
  { tab: 'settings', dockLabel: 'Settings', sidebarLabel: 'Settings', icon: 'tune' },
];

/** Canonical labels for Unicode and ML-TT Karthika output modes. */
export const SYNC_MODE_OPTIONS: readonly SyncModeOption[] = [
  {
    id: 'unicode',
    shortLabel: 'Unicode',
    badgeLabel: 'Unicode',
    historySubtitle: 'Malayalam Unicode mode',
  },
  {
    id: 'karthika',
    shortLabel: 'ML-TT',
    badgeLabel: 'ML-TT Karthika',
    historySubtitle: 'ML-TT Karthika mode',
  },
];

export const SYNC_MODE_META: Record<SyncMode, SyncModeOption> = {
  unicode: SYNC_MODE_OPTIONS[0],
  karthika: SYNC_MODE_OPTIONS[1],
};

export const MOBILE_ENCODING_OPTIONS: readonly SegmentOption<SyncMode>[] = SYNC_MODE_OPTIONS.map(
  (option) => ({
    id: option.id,
    label: option.shortLabel,
  }),
);
