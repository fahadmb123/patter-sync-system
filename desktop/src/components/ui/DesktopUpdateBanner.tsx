// [ui] Non-blocking Desktop in-app updater banner with live download progress bar

import { AnimatePresence, m } from 'framer-motion';
import { memo } from 'react';
import type { DesktopUpdateStatus } from '../../lib/bridge';
import { ActionButton } from './ActionButton';
import { GlassCard } from './GlassCard';
import { IconButton } from './IconButton';
import { MaterialIcon } from './Icons';

interface DesktopUpdateBannerProps {
  open: boolean;
  updateState: DesktopUpdateStatus | null;
  onUpdate: () => void;
  onRestartNow: () => void;
  onDismiss: () => void;
}

function formatMbValue(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(1);
}

export function formatDesktopProgressLabel(updateState: DesktopUpdateStatus): string {
  const transferred = updateState.bytesTransferred ?? 0;
  const total = updateState.totalBytes ?? 0;
  if (total > 0) {
    return `${formatMbValue(transferred)} MB / ${formatMbValue(total)} MB`;
  }
  if (transferred > 0) {
    return `${formatMbValue(transferred)} MB downloaded`;
  }
  return 'Starting download...';
}

export const DesktopUpdateBanner = memo(function DesktopUpdateBanner({
  open,
  updateState,
  onUpdate,
  onRestartNow,
  onDismiss,
}: DesktopUpdateBannerProps) {
  if (!updateState) return null;

  const isDownloading = updateState.status === 'downloading';
  const isDownloaded = updateState.status === 'downloaded';
  const isError = updateState.status === 'error';
  const percent = isDownloaded
    ? 100
    : Math.max(0, Math.min(100, Math.round(updateState.percent ?? 0)));

  return (
    <AnimatePresence>
      {open && (
        <div className="pointer-events-none fixed top-14 right-4 z-50 w-full max-w-[392px]">
          <m.aside
            role="dialog"
            aria-label="Application update"
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="pointer-events-auto"
          >
            <GlassCard
              variant="tier-1"
              className="rounded-2xl p-4 border border-surface/95 shadow-[0_20px_48px_rgba(15,23,42,0.16)] flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-full bg-primary text-on-primary inline-flex items-center justify-center shrink-0">
                    <MaterialIcon
                      name={isDownloaded ? 'restart_alt' : 'system_update'}
                      className="text-[19px]"
                    />
                  </span>
                  <div className="min-w-0 flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="font-headline font-extrabold text-title-sm text-on-surface truncate">
                        {isDownloaded
                          ? 'Update Ready'
                          : isDownloading
                            ? 'Downloading Update'
                            : isError
                              ? 'Update Interrupted'
                              : 'Update Available'}
                      </span>
                      {updateState.latestVersion && (
                        <span className="px-2 py-0.5 rounded-full glass-tier-3 font-mono text-[11px] font-semibold text-on-surface-variant shrink-0 tabular-nums">
                          v{updateState.latestVersion}
                        </span>
                      )}
                    </div>
                    <p className="font-body text-label-sm text-on-surface-variant line-clamp-2 mt-0.5">
                      {isDownloaded
                        ? 'Restarting to install...'
                        : isError
                          ? updateState.message || 'Unable to download the update right now.'
                          : isDownloading
                            ? formatDesktopProgressLabel(updateState)
                            : updateState.releaseNotes ||
                              'A newer version of PatterSync Desktop is ready to install.'}
                    </p>
                  </div>
                </div>

                {!isDownloaded && (
                  <IconButton
                    icon="close"
                    size="sm"
                    ariaLabel="Dismiss update notice"
                    onClick={onDismiss}
                  />
                )}
              </div>

              {(isDownloading || isDownloaded) && (
                <div className="flex flex-col gap-1.5">
                  <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percent}
                    className="h-2 w-full rounded-full bg-surface-variant/70 overflow-hidden"
                  >
                    <div
                      className="h-full rounded-full bg-primary transition-[width] duration-150 ease-out"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant tabular-nums">
                    <span>
                      {isDownloaded ? 'Download complete' : formatDesktopProgressLabel(updateState)}
                    </span>
                    <span className="font-semibold text-on-surface">{percent}%</span>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2">
                {!isDownloaded && !isDownloading && (
                  <ActionButton variant="glass" size="xs" onClick={onDismiss}>
                    Later
                  </ActionButton>
                )}

                {isDownloaded ? (
                  <ActionButton
                    variant="primary"
                    size="sm"
                    icon={<MaterialIcon name="restart_alt" className="text-[16px]" />}
                    onClick={onRestartNow}
                  >
                    Restart Now
                  </ActionButton>
                ) : isDownloading ? (
                  <ActionButton variant="glass" size="sm" disabled>
                    Downloading {percent}%
                  </ActionButton>
                ) : (
                  <ActionButton
                    variant="primary"
                    size="sm"
                    icon={<MaterialIcon name="system_update" className="text-[16px]" />}
                    onClick={onUpdate}
                  >
                    Update
                  </ActionButton>
                )}
              </div>
            </GlassCard>
          </m.aside>
        </div>
      )}
    </AnimatePresence>
  );
});
