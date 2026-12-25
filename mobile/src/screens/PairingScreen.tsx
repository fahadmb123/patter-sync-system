import { useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react';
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
  const [digits, setDigits] = useState<string[]>(() =>
    pairing.pairingCode.padEnd(6, ' ').slice(0, 6).split('').map((c) => (/\d/.test(c) ? c : '')),
  );
  const [scanning, setScanning] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const code = digits.join('');
  const isCodeComplete = /^\d{6}$/.test(code);

  function updateDigit(index: number, raw: string) {
    const clean = raw.replace(/\D/g, '');
    if (!clean) {
      setDigits((prev) => prev.map((d, i) => (i === index ? '' : d)));
      return;
    }

    const next = [...digits];
    clean
      .slice(0, 6 - index)
      .split('')
      .forEach((char, offset) => {
        next[index + offset] = char;
      });
    setDigits(next);

    const nextFocus = Math.min(5, index + clean.length);
    inputRefs.current[nextFocus]?.focus();
  }

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = pasted.padEnd(6, '').split('').slice(0, 6);
    setDigits(next);
    inputRefs.current[Math.min(5, pasted.length - 1)]?.focus();
  }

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

  async function handleMockScan() {
    setScanning(true);
    window.setTimeout(async () => {
      const next = await connectRelay('482915');
      setDigits(next.pairingCode.split(''));
      onPairingChange(next);
      setScanning(false);
    }, 900);
  }

  return (
    <div className="relative z-10 flex-1 flex flex-col gap-4">
      <header className="flex items-center justify-between gap-3 py-1">
        <div className="flex flex-col">
          <h1 className="font-headline font-black text-headline-lg text-on-surface tracking-[-0.025em]">
            Pair Desktop
          </h1>
          <p className="font-body font-semibold text-label-sm text-on-surface-variant">
            Link your Android mic to Windows
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-tier-3 shrink-0">
          <span
            className={`w-2 h-2 rounded-full ${
              pairing.connected ? 'bg-emerald emerald-glow' : 'bg-outline'
            }`}
            aria-hidden="true"
          />
          <span className="font-body font-bold text-label-sm text-on-surface">
            {pairing.connected ? 'Linked' : 'Offline'}
          </span>
        </div>
      </header>

      {/* QR Scanner Card */}
      <section className="w-full rounded-2xl glass-tier-2 p-5 flex flex-col items-center gap-4">
        <div className="relative w-40 h-40 rounded-2xl glass-tier-3 flex flex-col items-center justify-center gap-2 overflow-hidden">
          <span className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-primary rounded-tl-sm" />
          <span className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-primary rounded-tr-sm" />
          <span className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-primary rounded-bl-sm" />
          <span className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-primary rounded-br-sm" />

          <span
            className={`material-symbols-outlined text-[42px] text-primary ${
              scanning ? 'animate-pulse' : ''
            }`}
            aria-hidden="true"
          >
            qr_code_scanner
          </span>
          <span className="font-body font-bold text-label-sm text-on-surface-variant">
            {scanning ? 'Scanning QR...' : 'Desktop QR'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleMockScan}
          className="min-h-[44px] px-6 py-2.5 rounded-full glass-tier-3 font-body font-bold text-label-lg text-on-surface transition-colors duration-state-change"
        >
          {scanning ? 'Linking Desktop...' : 'Scan Desktop QR'}
        </button>
      </section>

      {/* 6-Digit PIN Card */}
      <form
        onSubmit={handleConnect}
        className="w-full rounded-2xl glass-tier-2 p-5 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-headline font-extrabold text-title-md text-on-surface">
              6-Digit Pairing PIN
            </h2>
            <p className="font-body font-medium text-label-sm text-on-surface-variant">
              Enter the code shown in PatterSync Desktop
            </p>
          </div>
        </div>

        <div
          role="group"
          aria-label="6-digit pairing PIN"
          className="grid grid-cols-6 gap-2"
        >
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => updateDigit(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              aria-label={`PIN digit ${index + 1}`}
              className="w-full h-12 rounded-xl glass-tier-3 font-mono font-bold text-headline-md text-center text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none transition-colors duration-state-change"
            />
          ))}
        </div>

        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="submit"
            disabled={!isCodeComplete}
            className="flex-1 min-h-[46px] px-5 py-3 rounded-full btn-sapphire bg-primary text-on-primary font-body font-bold text-label-lg disabled:opacity-50 transition-colors duration-state-change"
          >
            {pairing.connected ? 'Reconnect Desktop' : 'Connect Desktop'}
          </button>

          {pairing.connected && (
            <button
              type="button"
              onClick={handleDisconnect}
              className="min-h-[46px] px-4 py-3 rounded-full glass-tier-3 font-body font-bold text-label-lg text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-colors duration-state-change"
            >
              Unlink
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
