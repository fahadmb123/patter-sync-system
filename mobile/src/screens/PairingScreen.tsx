import { useState, type FormEvent } from 'react';
import {
  connectRelay,
  disconnectRelay,
  type PairingState,
} from '../lib/bridge';

interface PairingScreenProps {
  pairing: PairingState;
  onPairingChange: (next: PairingState) => void;
  onDone: () => void;
}

export function PairingScreen({
  pairing,
  onPairingChange,
  onDone,
}: PairingScreenProps) {
  const [code, setCode] = useState(pairing.pairingCode);
  const [scanning, setScanning] = useState(false);

  async function handleConnect(e: FormEvent) {
    e.preventDefault();
    const next = await connectRelay(code);
    onPairingChange(next);
    onDone();
  }

  async function handleDisconnect() {
    const next = await disconnectRelay();
    onPairingChange(next);
  }

  async function handleMockScan() {
    setScanning(true);
    setTimeout(async () => {
      const next = await connectRelay('482915');
      setCode(next.pairingCode);
      onPairingChange(next);
      setScanning(false);
    }, 900);
  }

  return (
    <div className="relative z-10 flex-1 flex flex-col gap-gutter-md">
      <header className="flex items-center justify-between gap-gutter-md">
        <h1 className="font-headline text-headline-lg text-on-surface">Pair Desktop</h1>
        <div className="inline-flex items-center gap-gutter-xs px-3 py-1.5 rounded-full glass-tier-3">
          <span
            className={`w-2 h-2 rounded-full ${
              pairing.connected ? 'bg-emerald emerald-glow' : 'bg-outline'
            }`}
            aria-hidden="true"
          />
          <span className="font-body text-label-sm text-on-surface">
            {pairing.connected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </header>

      <section className="w-full rounded-xl glass-tier-2 p-gutter-lg flex flex-col items-center gap-gutter-md">
        <div className="relative w-44 h-44 rounded-lg glass-tier-3 flex flex-col items-center justify-center gap-gutter-sm">
          <span className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-primary rounded-tl-sm" />
          <span className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-primary rounded-tr-sm" />
          <span className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-primary rounded-bl-sm" />
          <span className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-primary rounded-br-sm" />

          <span
            className={`material-symbols-outlined text-[44px] text-primary ${
              scanning ? 'animate-pulse' : ''
            }`}
            aria-hidden="true"
          >
            qr_code_scanner
          </span>
          <span className="font-body text-label-sm text-on-surface-variant">
            {scanning ? 'Scanning QR...' : 'Desktop QR Code'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleMockScan}
          className="px-gutter-lg py-2 rounded-full glass-tier-3 text-on-surface transition-colors duration-state-change"
        >
          <span className="font-body text-label-lg">
            {scanning ? 'Linking...' : 'Scan Desktop QR'}
          </span>
        </button>
      </section>

      <form
        onSubmit={handleConnect}
        className="w-full rounded-xl glass-tier-2 p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-title-md text-on-surface">
            6-Digit Pairing Code
          </h2>
          <span className="font-mono text-mono-sm text-on-surface-variant">PIN</span>
        </div>

        <label className="w-full">
          <span className="sr-only">6-digit pairing code</span>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="482915"
            className="w-full px-gutter-lg py-3 rounded-full glass-tier-3 font-mono text-headline-md tracking-[0.35em] text-center text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-state-change"
          />
        </label>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="submit"
            className="flex-1 px-gutter-lg py-3 rounded-full btn-sapphire bg-primary text-on-primary transition-colors duration-state-change"
          >
            <span className="font-body text-label-lg">
              {pairing.connected ? 'Reconnect Desktop' : 'Connect Desktop'}
            </span>
          </button>

          {pairing.connected && (
            <button
              type="button"
              onClick={handleDisconnect}
              className="px-gutter-md py-3 rounded-full glass-tier-3 text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-colors duration-state-change"
            >
              <span className="font-body text-label-lg">Unlink</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
