import { QRCodeSVG } from 'qrcode.react';
import { memo } from 'react';
import logoMark from '../../assets/logo-mark.png';
import { formatPairingCode } from '../../data/desktopConfig';
import { ActionButton, GlassCard, MaterialIcon, StatusBadge } from '../ui';

interface DevicePairingCardProps {
  sessionId: string;
  isSocketConnected: boolean;
  isMobileConnected: boolean;
  isMobileActive?: boolean;
  copiedCode: boolean;
  compact?: boolean;
  onCopyCode: () => void;
  onNewCode: () => void;
}

export const DevicePairingCard = memo(function DevicePairingCard({
  sessionId,
  isSocketConnected,
  isMobileConnected,
  isMobileActive = false,
  copiedCode,
  compact = false,
  onCopyCode,
  onNewCode,
}: DevicePairingCardProps) {
  const formattedCode = formatPairingCode(sessionId);
  const qrValue = sessionId ? `pattersync://pair/${sessionId}` : '';

  const statusLabel = !isSocketConnected
    ? 'Disconnected'
    : isMobileActive
      ? 'Mobile Connected • Listening...'
      : isMobileConnected
        ? 'Mobile Connected'
        : 'Waiting for Mobile...';

  const statusTone =
    isMobileConnected || isMobileActive
      ? 'emerald'
      : isSocketConnected
        ? 'primary'
        : 'muted';

  return (
    <div
      className={`flex ${
        compact ? 'flex-col items-center text-center' : 'flex-col md:flex-row items-center md:items-stretch justify-between'
      } gap-5 w-full`}
    >
      <GlassCard
        variant="tier-3"
        className="p-3.5 rounded-2xl bg-surface/95 inline-flex items-center justify-center shrink-0 shadow-sm"
      >
        {qrValue ? (
          <QRCodeSVG
            value={qrValue}
            size={180}
            bgColor="#ffffff"
            fgColor="#090d16"
            level="H"
            imageSettings={{
              src: logoMark,
              height: 36,
              width: 36,
              excavate: true,
            }}
          />
        ) : (
          <div className="w-[180px] h-[180px] flex flex-col items-center justify-center gap-2 text-on-surface-variant">
            <span className="w-6 h-6 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
            <span className="font-body text-label-sm">Connecting...</span>
          </div>
        )}
      </GlassCard>

      <div
        className={`flex-1 flex flex-col justify-between gap-4 ${
          compact ? 'items-center w-full' : 'items-center md:items-start'
        }`}
      >
        <div className={`flex flex-col gap-2 ${compact ? 'items-center' : 'items-center md:items-start'}`}>
          <StatusBadge
            label={statusLabel}
            tone={statusTone}
            pulse={isMobileActive || (isSocketConnected && !isMobileConnected)}
          />

          <span className="font-body text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant pt-1">
            6-Character Pairing Code
          </span>

          <div className="px-4 py-2.5 rounded-xl glass-tier-3 border border-surface/90">
            <span className="font-mono font-black text-2xl sm:text-3xl text-on-surface tracking-[0.28em] pl-[0.28em] select-all tabular-nums">
              {formattedCode}
            </span>
          </div>

          <p className="font-body text-label-sm text-on-surface-variant max-w-[34ch]">
            Scan the QR code or enter this code on PatterSync Mobile to link devices.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <ActionButton
            variant="glass"
            size="sm"
            disabled={!sessionId}
            icon={<MaterialIcon name={copiedCode ? 'check' : 'content_copy'} className="text-[16px]" />}
            onClick={onCopyCode}
          >
            {copiedCode ? 'Copied Code' : 'Copy Code'}
          </ActionButton>

          <ActionButton
            variant="primary"
            size="sm"
            icon={<MaterialIcon name="refresh" className="text-[16px]" />}
            onClick={onNewCode}
          >
            New Code
          </ActionButton>
        </div>
      </div>
    </div>
  );
});
