import { memo } from 'react';
import type { PairingState } from '../../lib/bridge';
import { BrandLogo, GLASS_VARIANT_CLASSES, IconButton, StatusDot } from '../ui';

interface MobileHeaderProps {
  pairing: PairingState;
  isSocketConnected?: boolean;
  isLaptopConnected?: boolean;
  isListening?: boolean;
  onOpenPair: () => void;
  onOpenSidebar: () => void;
}

export const MobileHeader = memo(function MobileHeader({
  pairing,
  isSocketConnected = false,
  isLaptopConnected = false,
  isListening = false,
  onOpenPair,
  onOpenSidebar,
}: MobileHeaderProps) {
  const statusLabel = !pairing.pairingCode
    ? 'Pair Laptop'
    : !isSocketConnected
      ? 'Disconnected'
      : isListening
        ? 'Listening...'
        : isLaptopConnected
          ? 'Connected to Laptop'
          : pairing.connected
            ? 'Waiting for Laptop...'
            : 'Reconnecting...';

  const isHealthy = Boolean(pairing.pairingCode) && isSocketConnected && pairing.connected;

  return (
    <header className="flex items-center justify-between gap-2 py-1 min-w-0">
      <BrandLogo />

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenPair}
          className={`inline-flex items-center gap-1.5 min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-full ${GLASS_VARIANT_CLASSES['tier-3']} transition-colors duration-state-change`}
        >
          <StatusDot connected={isHealthy} />
          <span className="font-body font-bold text-[11px] sm:text-label-sm text-on-surface whitespace-nowrap">
            {statusLabel}
          </span>
        </button>

        <IconButton
          icon="menu"
          size="md"
          ariaLabel="Open menu sidebar"
          onClick={onOpenSidebar}
        />
      </div>
    </header>
  );
});
