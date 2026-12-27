import { AnimatePresence, m } from 'framer-motion';
import { memo, useEffect, useMemo, useState } from 'react';
import {
  MOBILE_NAV_ITEMS,
  SYNC_MODE_OPTIONS,
  type MobileTab,
} from '../../data/navigation';
import { useOverlayBehavior } from '../../hooks';
import {
  formatByteSize,
  getStorageEstimate,
  requestPersistentStorage,
  type PairingState,
  type StorageEstimateInfo,
} from '../../lib/bridge';
import type { SyncMode } from '../../lib/mockData';
import {
  ActionButton,
  BrandLogo,
  GLASS_VARIANT_CLASSES,
  GlassCard,
  IconButton,
  MaterialIcon,
  SegmentedControl,
  StatusDot,
  ToggleSwitch,
} from '../ui';

interface MobileSidebarProps {
  open: boolean;
  activeTab: MobileTab;
  pairing: PairingState;
  syncMode: SyncMode;
  autoSend: boolean;
  userName?: string;
  userEmail?: string;
  onClose: () => void;
  onNavigate: (tab: MobileTab) => void;
  onSyncModeChange: (mode: SyncMode) => void;
  onAutoSendChange: (enabled: boolean) => void;
  onLogOut?: () => void;
}

const EMPTY_STORAGE_INFO: StorageEstimateInfo = {
  usageBytes: 0,
  quotaBytes: 0,
  persisted: false,
  supported: false,
};

export const MobileSidebar = memo(function MobileSidebar({
  open,
  activeTab,
  pairing,
  syncMode,
  autoSend,
  userName,
  userEmail,
  onClose,
  onNavigate,
  onSyncModeChange,
  onAutoSendChange,
  onLogOut,
}: MobileSidebarProps) {
  useOverlayBehavior(open, onClose);
  const [storageInfo, setStorageInfo] = useState<StorageEstimateInfo>(EMPTY_STORAGE_INFO);

  useEffect(() => {
    if (!open) return;
    let active = true;
    void (async () => {
      await requestPersistentStorage();
      const estimate = await getStorageEstimate();
      if (active) setStorageInfo(estimate);
    })();
    return () => {
      active = false;
    };
  }, [open]);

  const segmentOptions = useMemo(
    () => SYNC_MODE_OPTIONS.map((item) => ({ id: item.id, label: item.shortLabel })),
    [],
  );

  function handleNavClick(tab: MobileTab) {
    onNavigate(tab);
    onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <m.div
          role="dialog"
          aria-modal="true"
          aria-label="PatterSync mobile menu and sync settings"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end items-stretch overflow-x-hidden bg-secondary/25 backdrop-blur-sm pt-[max(1rem,calc(env(safe-area-inset-top)+0.5rem))] pb-[max(1rem,calc(env(safe-area-inset-bottom)+0.75rem))] pl-6 pr-3"
          onClick={onClose}
        >
          <m.aside
            initial={{ x: '110%' }}
            animate={{ x: 0 }}
            exit={{ x: '110%' }}
            transition={{ type: 'spring', stiffness: 310, damping: 32 }}
            className={`h-full max-h-full w-full max-w-[312px] rounded-[28px] ${GLASS_VARIANT_CLASSES['tier-1']} flex flex-col p-4`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 flex items-center justify-between gap-2 pb-4 border-b border-surface/60">
              <BrandLogo compactBadge />
              <IconButton
                icon="close"
                size="sm"
                ariaLabel="Close sidebar"
                onClick={onClose}
              />
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto py-4 flex flex-col gap-4">
              <nav aria-label="Sidebar navigation" className="flex flex-col gap-1.5">
                {MOBILE_NAV_ITEMS.map((item) => {
                  const active = activeTab === item.tab;
                  return (
                    <button
                      key={item.tab}
                      type="button"
                      onClick={() => handleNavClick(item.tab)}
                      aria-current={active ? 'page' : undefined}
                      className={`min-h-[44px] w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-body font-bold text-label-lg text-left transition-colors duration-state-change ${
                        active
                          ? 'bg-surface/85 text-primary border border-surface/95 shadow-sm'
                          : 'text-on-surface-variant hover:bg-surface/45 hover:text-on-surface'
                      }`}
                    >
                      <MaterialIcon name={item.icon} className="text-[20px] shrink-0" />
                      <span className="truncate">{item.sidebarLabel}</span>
                    </button>
                  );
                })}
              </nav>

              <GlassCard
                as="section"
                variant="tier-2"
                className="rounded-2xl p-3.5 flex flex-col gap-3.5"
              >
                <div className="flex flex-col gap-2">
                  <span className="font-headline font-extrabold text-label-lg text-on-surface">
                    Sync Output Mode
                  </span>
                  <SegmentedControl
                    options={segmentOptions}
                    value={syncMode}
                    onChange={onSyncModeChange}
                    ariaLabel="Sync mode"
                  />
                </div>

                <div className="pt-3 border-t border-surface/70">
                  <ToggleSwitch
                    checked={autoSend}
                    onChange={onAutoSendChange}
                    label="Auto-send"
                    description="Relay on mic stop"
                    ariaLabel="Auto-send on Stop"
                  />
                </div>
              </GlassCard>

              <GlassCard
                as="section"
                variant="tier-2"
                className="rounded-2xl p-3.5 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-headline font-extrabold text-label-lg text-on-surface">
                    On-Device Storage
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-body font-bold text-[11px] ${
                      storageInfo.persisted
                        ? 'bg-emerald-container text-on-emerald-container'
                        : 'glass-tier-3 text-on-surface-variant'
                    }`}
                  >
                    {storageInfo.persisted ? 'Persistent' : 'IndexedDB'}
                  </span>
                </div>
                <p className="font-mono text-mono-sm text-on-surface tabular-nums">
                  {storageInfo.supported
                    ? `${formatByteSize(storageInfo.usageBytes)} used / ${formatByteSize(storageInfo.quotaBytes)} available`
                    : 'Local IndexedDB active'}
                </p>
                <p className="font-body text-[11px] font-semibold text-on-surface-variant">
                  Stored locally in phone app storage
                </p>
              </GlassCard>
            </div>

            <div className="shrink-0 pt-2">
              <GlassCard
                variant="tier-3"
                className="rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2"
              >
                <div className="inline-flex items-center gap-2 min-w-0">
                  <StatusDot connected={pairing.connected} size="md" />
                  <div className="flex flex-col min-w-0">
                    <span className="font-body font-bold text-label-sm text-on-surface truncate">
                      {pairing.connected ? 'Laptop Linked' : 'Not Paired'}
                    </span>
                    <span className="font-mono text-mono-sm text-on-surface-variant">
                      {pairing.pairingCode ? `CODE ${pairing.pairingCode}` : 'Unlinked'}
                    </span>
                  </div>
                </div>

                <ActionButton
                  variant="subtle"
                  size="xs"
                  className="min-h-0"
                  onClick={() => handleNavClick('pair')}
                >
                  {pairing.connected ? 'Manage' : 'Pair'}
                </ActionButton>
              </GlassCard>

              {onLogOut && (
                <GlassCard
                  variant="tier-3"
                  className="mt-2 rounded-2xl p-3 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full glass-tier-2 text-primary inline-flex items-center justify-center shrink-0">
                      <span className="font-body font-bold text-label-sm">
                        {(userName?.trim()[0] || userEmail?.trim()[0] || 'P').toUpperCase()}
                      </span>
                    </div>
                    <div className="flex flex-col min-w-0 leading-tight">
                      <span className="font-body font-bold text-label-sm text-on-surface truncate">
                        {userName || 'Synced Account'}
                      </span>
                      <span className="font-body text-[11px] text-on-surface-variant truncate">
                        {userEmail || 'Active Session'}
                      </span>
                    </div>
                  </div>

                  <ActionButton
                    variant="danger-hover"
                    size="xs"
                    className="min-h-0 shrink-0"
                    icon={<MaterialIcon name="logout" className="text-[14px]" />}
                    onClick={() => {
                      onClose();
                      onLogOut();
                    }}
                  >
                    Sign Out
                  </ActionButton>
                </GlassCard>
              )}
            </div>
          </m.aside>
        </m.div>
      )}
    </AnimatePresence>
  );
});
