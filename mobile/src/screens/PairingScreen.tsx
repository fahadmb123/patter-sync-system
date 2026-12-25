// [screens] Desktop QR scanner and 6-digit PIN pairing screen reusing shared primitives

import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ActionButton,
  GlassCard,
  MaterialIcon,
  PinCodeInput,
  ScreenHeader,
} from '../components/ui';
import { connectRelay, disconnectRelay, type PairingState } from '../lib/bridge';

interface PairingScreenProps {
  pairing: PairingState;
  onPairingChange: (next: PairingState) => void;
  onDone: () => void;
}

const VIEWFINDER_CORNERS = [
  'top-3 left-3 border-t-2 border-l-2 rounded-tl-sm',
  'top-3 right-3 border-t-2 border-r-2 rounded-tr-sm',
  'bottom-3 left-3 border-b-2 border-l-2 rounded-bl-sm',
  'bottom-3 right-3 border-b-2 border-r-2 rounded-br-sm',
] as const;

function parsePinDigits(code: string): string[] {
  return code
    .padEnd(6, ' ')
    .slice(0, 6)
    .split('')
    .map((c) => (/\d/.test(c) ? c : ''));
}

/**
 * Allows pairing or unlinking the mobile client with PatterSync Desktop via QR or 6-digit PIN.
 */
export function PairingScreen({ pairing, onPairingChange, onDone }: PairingScreenProps) {
  const [digits, setDigits] = useState<string[]>(() => parsePinDigits(pairing.pairingCode));
  const [scanning, setScanning] = useState(false);
  const scanTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (scanTimerRef.current !== null) {
        window.clearTimeout(scanTimerRef.current);
      }
    };
  }, []);

  const code = digits.join('');
  const isCodeComplete = /^\d{6}$/.test(code);

  async function handleConnect(e: FormEvent) {
    e.preventDefault();
    if (!isCodeComplete) return;
    const next = await connectRelay(code);
    onPairingChange(next);
    onDone();
  }

  async function handleDisconnect() {
    const next = await disconnectRelay();
    onPairingChange(next);
  }

  function handleMockScan() {
    if (scanTimerRef.current !== null) {
      window.clearTimeout(scanTimerRef.current);
    }
    setScanning(true);
    scanTimerRef.current = window.setTimeout(async () => {
      const next = await connectRelay('482915');
      setDigits(next.pairingCode.split(''));
      onPairingChange(next);
      setScanning(false);
      scanTimerRef.current = null;
    }, 900);
  }

  return (
    <div className="relative z-10 flex-1 flex flex-col gap-4">
      <ScreenHeader title="Pair Desktop" subtitle="Link your Android mic to Windows" />

      <GlassCard
        as="section"
        variant="tier-2"
        className="w-full rounded-2xl p-4 sm:p-5 flex flex-col items-center gap-4"
      >
        <GlassCard
          variant="tier-3"
          className="relative w-36 h-36 sm:w-40 sm:h-40 rounded-2xl flex flex-col items-center justify-center gap-2 overflow-hidden"
        >
          {VIEWFINDER_CORNERS.map((cornerClass, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              className={`absolute w-5 h-5 border-primary ${cornerClass}`}
            />
          ))}

          <MaterialIcon
            name="qr_code_scanner"
            className={`text-[38px] sm:text-[42px] text-primary ${
              scanning ? 'animate-pulse' : ''
            }`}
          />
          <span className="font-body font-bold text-label-sm text-on-surface-variant">
            {scanning ? 'Scanning QR...' : 'Desktop QR'}
          </span>
        </GlassCard>

        <ActionButton
          variant="glass"
          size="lg"
          className="w-full sm:w-auto px-6"
          onClick={handleMockScan}
        >
          {scanning ? 'Linking Desktop...' : 'Scan Desktop QR'}
        </ActionButton>
      </GlassCard>

      <form
        onSubmit={handleConnect}
        className="w-full rounded-2xl glass-tier-2 p-4 sm:p-5 flex flex-col gap-4"
      >
        <div>
          <h2 className="font-headline font-extrabold text-title-md text-on-surface">
            6-Digit Pairing PIN
          </h2>
          <p className="font-body font-medium text-label-sm text-on-surface-variant">
            Enter the code shown in PatterSync Desktop
          </p>
        </div>

        <PinCodeInput digits={digits} onChange={setDigits} />

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
          <ActionButton
            type="submit"
            variant="primary"
            size="lg"
            disabled={!isCodeComplete}
            className="flex-1"
          >
            {pairing.connected ? 'Reconnect Desktop' : 'Connect Desktop'}
          </ActionButton>

          {pairing.connected && (
            <ActionButton
              variant="danger-hover"
              size="lg"
              className="px-4"
              onClick={handleDisconnect}
            >
              Unlink
            </ActionButton>
          )}
        </div>
      </form>
    </div>
  );
}

export default PairingScreen;
