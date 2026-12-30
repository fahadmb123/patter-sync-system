import { memo, useEffect, useState, type FormEvent } from 'react';
import {
  ActionButton,
  GlassCard,
  MaterialIcon,
  ScreenHeader,
  StatusDot,
} from '../components/ui';
import { type PairResult } from '../hooks/useMobileVoiceStream';
import {
  extractPairingCode,
  normalizePairingCode,
  scanPairingQrCode,
} from '../lib/bridge';

interface PairingScreenProps {
  pairedSessionId: string;
  isSocketConnected: boolean;
  isSessionJoined: boolean;
  isLaptopConnected: boolean;
  pairingError: string | null;
  onPairWithCode: (rawCode: string) => Promise<PairResult>;
  onUnpair: () => Promise<void>;
  onDone: () => void;
}

export const PairingScreen = memo(function PairingScreen({
  pairedSessionId,
  isSocketConnected,
  isSessionJoined,
  isLaptopConnected,
  pairingError,
  onPairWithCode,
  onUnpair,
  onDone,
}: PairingScreenProps) {
  const [codeInput, setCodeInput] = useState(pairedSessionId);
  const [scanning, setScanning] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [unpairing, setUnpairing] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (pairedSessionId) {
      setCodeInput(pairedSessionId);
    }
  }, [pairedSessionId]);

  const cleanCode = normalizePairingCode(codeInput);
  const isCodeReady = /^[A-Z0-9]{6}$/.test(cleanCode);
  const displayError = localError ?? pairingError;
  const hasSavedPairing = Boolean(pairedSessionId);

  const statusText = !hasSavedPairing
    ? 'Not Paired'
    : !isSocketConnected
      ? 'Disconnected'
      : isLaptopConnected
        ? 'Connected to Laptop'
        : isSessionJoined
          ? 'Waiting for Laptop...'
          : 'Reconnecting...';

  function handleCodeChange(raw: string) {
    setLocalError(null);
    const extracted = extractPairingCode(raw);
    setCodeInput(extracted ?? normalizePairingCode(raw));
  }

  async function handleConnect(e: FormEvent) {
    e.preventDefault();
    if (!isCodeReady || connecting) return;

    setLocalError(null);
    setConnecting(true);
    try {
      const result = await onPairWithCode(cleanCode);
      if (result.ok) {
        onDone();
      } else {
        setLocalError(result.error);
      }
    } finally {
      setConnecting(false);
    }
  }

  async function handleScanQr() {
    if (scanning || connecting) return;
    setLocalError(null);
    setScanning(true);

    try {
      const scannedCode = await scanPairingQrCode();
      setCodeInput(scannedCode);
      setConnecting(true);
      const result = await onPairWithCode(scannedCode);
      if (result.ok) {
        onDone();
      } else {
        setLocalError(result.error);
      }
    } catch (error) {
      setLocalError(
        error instanceof Error ? error.message : 'Unable to scan QR code.',
      );
    } finally {
      setScanning(false);
      setConnecting(false);
    }
  }

  async function handleUnpair() {
    setUnpairing(true);
    setLocalError(null);
    try {
      await onUnpair();
      setCodeInput('');
    } finally {
      setUnpairing(false);
    }
  }

  return (
    <div className="relative z-10 flex-1 flex flex-col gap-4">
      <ScreenHeader
        title="Pair with Laptop"
        subtitle="Scan QR code or enter 6-character session code"
        rightAction={
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-tier-3">
            <StatusDot connected={hasSavedPairing && isSocketConnected && isSessionJoined} />
            <span className="font-body font-bold text-label-sm text-on-surface whitespace-nowrap">
              {statusText}
            </span>
          </div>
        }
      />

      <GlassCard
        as="section"
        variant="tier-2"
        className="w-full rounded-2xl p-4 sm:p-5 flex flex-col items-center gap-4"
      >
        <GlassCard
          variant="tier-3"
          className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-2xl flex flex-col items-center justify-center gap-2 overflow-hidden"
        >
          <span
            aria-hidden="true"
            className="absolute w-5 h-5 border-primary top-3 left-3 border-t-2 border-l-2 rounded-tl-sm"
          />
          <span
            aria-hidden="true"
            className="absolute w-5 h-5 border-primary top-3 right-3 border-t-2 border-r-2 rounded-tr-sm"
          />
          <span
            aria-hidden="true"
            className="absolute w-5 h-5 border-primary bottom-3 left-3 border-b-2 border-l-2 rounded-bl-sm"
          />
          <span
            aria-hidden="true"
            className="absolute w-5 h-5 border-primary bottom-3 right-3 border-b-2 border-r-2 rounded-br-sm"
          />

          <MaterialIcon
            name="qr_code_scanner"
            className={`text-[40px] text-primary ${scanning ? 'animate-pulse' : ''}`}
          />
          <span className="font-body font-bold text-label-sm text-on-surface-variant">
            {scanning ? 'Scanning...' : 'Scan Laptop QR'}
          </span>
        </GlassCard>

        <ActionButton
          variant="glass"
          size="lg"
          disabled={scanning || connecting}
          className="w-full sm:w-auto px-6"
          icon={<MaterialIcon name="qr_code_scanner" className="text-[18px]" />}
          onClick={() => void handleScanQr()}
        >
          {scanning ? 'Opening Scanner...' : 'Scan QR Code'}
        </ActionButton>
      </GlassCard>

      <form
        onSubmit={(e) => void handleConnect(e)}
        className="w-full rounded-2xl glass-tier-2 p-4 sm:p-5 flex flex-col gap-4"
      >
        <div>
          <h2 className="font-headline font-extrabold text-title-md text-on-surface">
            Manual Pairing Code
          </h2>
          <p className="font-body font-medium text-label-sm text-on-surface-variant">
            Enter the 6-character code shown on PatterSync Desktop
          </p>
        </div>

        <input
          type="text"
          value={codeInput}
          onChange={(e) => handleCodeChange(e.target.value)}
          maxLength={48}
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          placeholder="A7K9P2"
          aria-label="6-character pairing code"
          className="w-full h-14 px-4 rounded-xl glass-tier-3 font-mono font-black text-2xl text-center text-on-surface uppercase tracking-[0.35em] pl-[calc(1rem+0.35em)] placeholder:text-on-surface-variant/40 focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none transition-colors duration-state-change"
        />

        {displayError && (
          <div
            role="alert"
            className="w-full rounded-xl bg-error-container text-on-error-container px-3.5 py-2.5 flex items-start gap-2 font-body text-label-sm font-medium"
          >
            <MaterialIcon name="error" className="text-[16px] shrink-0 mt-0.5" />
            <span className="min-w-0 flex-1 break-words leading-relaxed">{displayError}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
          <ActionButton
            type="submit"
            variant="primary"
            size="lg"
            disabled={!isCodeReady || connecting}
            className="flex-1"
          >
            {connecting ? 'Connecting...' : isSessionJoined ? 'Reconnect Laptop' : 'Connect'}
          </ActionButton>

          {hasSavedPairing && (
            <ActionButton
              variant="danger-hover"
              size="lg"
              disabled={unpairing}
              className="px-4"
              onClick={() => void handleUnpair()}
            >
              {unpairing ? 'Disconnecting...' : 'Disconnect / Unpair'}
            </ActionButton>
          )}
        </div>
      </form>
    </div>
  );
});

export default PairingScreen;
