import { AnimatePresence, m } from 'framer-motion';
import { memo } from 'react';
import { formatMobileProgressLabel, type MobileUpdateStage } from '../../hooks/useMobileUpdater';
import { MaterialIcon } from './Icons';

interface AppUpdateBannerProps {
  open: boolean;
  latestVersion: string;
  releaseNotes?: string;
  stage: MobileUpdateStage;
  percent: number;
  bytesDownloaded: number;
  totalBytes: number;
  errorMessage?: string | null;
  onUpdate: () => void;
  onDismiss: () => void;
}

export const AppUpdateBanner = memo(function AppUpdateBanner({
  open,
  latestVersion,
  releaseNotes,
  stage,
  percent,
  bytesDownloaded,
  totalBytes,
  errorMessage,
  onUpdate,
  onDismiss,
}: AppUpdateBannerProps) {
  const summaryNote = releaseNotes
    ?.split(/\r?\n/)
    .map((line) => line.replace(/^[-*#\s]+/, '').trim())
    .find(Boolean);

  const isDownloading = stage === 'downloading';
  const isInstalling = stage === 'installing';
  const needsPermission = stage === 'permission_required';
  const isError = stage === 'error';
  const showProgressBar = isDownloading || isInstalling || needsPermission;
  const displayPercent =
    isInstalling || needsPermission ? 100 : Math.max(0, Math.min(100, Math.round(percent)));

  const headline = isInstalling
    ? 'Opening Installer'
    : isDownloading
      ? 'Downloading Update'
      : needsPermission
        ? 'Install Permission Needed'
        : isError
          ? 'Update Failed'
          : 'Update Available';

  const subtitle = isInstalling
    ? 'Tap Install on the Android prompt to finish updating.'
    : isDownloading
      ? formatMobileProgressLabel(bytesDownloaded, totalBytes)
      : needsPermission
        ? 'Allow "Install unknown apps" for PatterSync, then return or tap Update.'
        : isError
          ? errorMessage || 'Unable to download the update right now.'
          : summaryNote || 'A newer PatterSync Android release is ready to install.';

  return (
    <AnimatePresence>
      {open && (
        <div className="pointer-events-none fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-50 flex justify-center">
          <m.aside
            role="region"
            aria-label="App update available"
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="pointer-events-auto w-full max-w-[406px] rounded-2xl bg-[#000000] text-[#FFFFFF] border border-[#FFFFFF]/20 shadow-[0_18px_46px_rgba(0,0,0,0.45)] px-4 py-3.5 flex flex-col gap-2.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-full bg-[#FFFFFF] text-[#000000] inline-flex items-center justify-center shrink-0">
                  <MaterialIcon name="system_update" className="text-[18px]" />
                </span>
                <div className="min-w-0 flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="font-headline font-extrabold text-[14px] text-[#FFFFFF] truncate">
                      {headline}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#FFFFFF]/15 font-mono text-[11px] font-semibold text-[#FFFFFF] shrink-0 tabular-nums">
                      v{latestVersion}
                    </span>
                  </div>
                  <p className="font-body text-[12px] text-[#FFFFFF]/75 line-clamp-2 mt-0.5">
                    {subtitle}
                  </p>
                </div>
              </div>

              {!isDownloading && (
                <button
                  type="button"
                  onClick={onDismiss}
                  aria-label="Dismiss update banner"
                  className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[#FFFFFF]/70 hover:text-[#FFFFFF] hover:bg-[#FFFFFF]/10 transition-colors duration-state-change shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]/40"
                >
                  <MaterialIcon name="close" className="text-[17px]" />
                </button>
              )}
            </div>

            {showProgressBar && (
              <div className="flex flex-col gap-1.5">
                <div
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={displayPercent}
                  className="h-2 w-full rounded-full bg-[#FFFFFF]/20 overflow-hidden"
                >
                  <div
                    className="h-full rounded-full bg-[#FFFFFF] transition-[width] duration-150 ease-out"
                    style={{ width: `${displayPercent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-[#FFFFFF]/80 tabular-nums">
                  <span>
                    {isDownloading
                      ? formatMobileProgressLabel(bytesDownloaded, totalBytes)
                      : isInstalling
                        ? 'Launching installer...'
                        : 'APK downloaded'}
                  </span>
                  <span className="font-bold text-[#FFFFFF]">{displayPercent}%</span>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2">
              {!isDownloading && !isInstalling && (
                <button
                  type="button"
                  onClick={onDismiss}
                  className="px-3 py-1.5 rounded-full font-body font-semibold text-[12px] text-[#FFFFFF]/80 hover:text-[#FFFFFF] hover:bg-[#FFFFFF]/10 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]/35"
                >
                  Later
                </button>
              )}

              <button
                type="button"
                disabled={isDownloading || isInstalling}
                onClick={onUpdate}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FFFFFF] text-[#000000] hover:bg-[#FFFFFF]/90 disabled:opacity-75 disabled:pointer-events-none font-body font-bold text-[12px] transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]/60"
              >
                <MaterialIcon name="system_update" className="text-[15px]" />
                <span>
                  {isDownloading
                    ? `Downloading ${displayPercent}%`
                    : isInstalling
                      ? 'Installing...'
                      : 'Update'}
                </span>
              </button>
            </div>
          </m.aside>
        </div>
      )}
    </AnimatePresence>
  );
});
