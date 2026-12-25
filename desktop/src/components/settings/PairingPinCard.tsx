// [settings] Reusable QR & 6-digit Pairing PIN display card

import { memo } from 'react';
import { formatPairingPin } from '../../data/desktopConfig';
import { GlassCard, IconButton, MaterialIcon } from '../ui';

interface PairingPinCardProps {
  pairingPin: string;
  onRegenerate: () => void;
}

/**
 * Displays the active 6-digit PIN, QR icon, and one-click PIN regeneration button.
 */
export const PairingPinCard = memo(function PairingPinCard({
  pairingPin,
  onRegenerate,
}: PairingPinCardProps) {
  return (
    <GlassCard
      variant="tier-3"
      className="w-full md:w-auto rounded-lg p-gutter-md flex items-center justify-between gap-4 shrink-0"
    >
      <div className="w-12 h-12 rounded-md bg-primary-container text-primary inline-flex items-center justify-center shrink-0">
        <MaterialIcon name="qr_code_2" className="text-[30px]" />
      </div>
      <div className="flex flex-col">
        <span className="font-body text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
          Pairing PIN
        </span>
        <span className="font-mono font-bold text-headline-md text-on-surface tracking-widest tabular-nums">
          {formatPairingPin(pairingPin)}
        </span>
      </div>
      <IconButton
        icon="refresh"
        size="sm"
        ariaLabel="Regenerate pairing PIN"
        title="Generate new 6-digit PIN"
        onClick={onRegenerate}
      />
    </GlassCard>
  );
});
