import { AnimatePresence, m } from 'framer-motion';
import { memo, useEffect } from 'react';
import { BrandMarkIcon, GlassCard, IconButton } from '../ui';
import { DevicePairingCard } from './DevicePairingCard';

interface DevicePairingModalProps {
  open: boolean;
  sessionId: string;
  isSocketConnected: boolean;
  isMobileConnected: boolean;
  isMobileActive: boolean;
  copiedCode: boolean;
  onCopyCode: () => void;
  onNewCode: () => void;
  onClose: () => void;
}

export const DevicePairingModal = memo(function DevicePairingModal({
  open,
  sessionId,
  isSocketConnected,
  isMobileConnected,
  isMobileActive,
  copiedCode,
  onCopyCode,
  onNewCode,
  onClose,
}: DevicePairingModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, open]);

  return (
    <AnimatePresence>
      {open && (
        <m.div
          role="dialog"
          aria-modal="true"
          aria-label="Pair mobile device"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-secondary/25 backdrop-blur-sm"
        >
          <m.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px]"
          >
            <GlassCard
              variant="tier-1"
              className="rounded-2xl p-5 sm:p-6 flex flex-col gap-4 border border-surface/95"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-surface/70">
                <div className="flex items-center gap-2.5 min-w-0">
                  <BrandMarkIcon className="w-7 h-7 shrink-0" />
                  <div className="min-w-0">
                    <h2 className="font-headline font-extrabold text-title-lg text-on-surface">
                      Device Pairing
                    </h2>
                    <p className="font-body text-label-sm text-on-surface-variant">
                      Connect PatterSync Mobile to this laptop
                    </p>
                  </div>
                </div>
                <IconButton
                  icon="close"
                  size="sm"
                  ariaLabel="Close device pairing dialog"
                  onClick={onClose}
                />
              </div>

              <DevicePairingCard
                compact
                sessionId={sessionId}
                isSocketConnected={isSocketConnected}
                isMobileConnected={isMobileConnected}
                isMobileActive={isMobileActive}
                copiedCode={copiedCode}
                onCopyCode={onCopyCode}
                onNewCode={onNewCode}
              />
            </GlassCard>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
});
