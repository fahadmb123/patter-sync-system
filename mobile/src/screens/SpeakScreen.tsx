import { useEffect, useRef, useState } from 'react';
import {
  sendTranscriptToDesktop,
  startMicCapture,
  type PairingState,
} from '../lib/bridge';
import {
  MOCK_LIVE_STREAM,
  type MobileTranscript,
  type SyncMode,
} from '../lib/mockData';

interface SpeakScreenProps {
  pairing: PairingState;
  syncMode: SyncMode;
  autoSend: boolean;
  onOpenPair: () => void;
  onOpenDrawer: () => void;
  onTranscriptSent: () => void;
}

function formatDuration(seconds: number): string {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function SpeakScreen({
  pairing,
  syncMode,
  autoSend,
  onOpenPair,
  onOpenDrawer,
  onTranscriptSent,
}: SpeakScreenProps) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [levels, setLevels] = useState<number[]>(() => Array(12).fill(0.18));
  const [currentPhrase, setCurrentPhrase] = useState<MobileTranscript>(
    MOCK_LIVE_STREAM[0],
  );
  const [sentBadge, setSentBadge] = useState(true);
  const stopCaptureRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [recording]);

  useEffect(() => {
    return () => {
      stopCaptureRef.current?.();
    };
  }, []);

  async function toggleRecording() {
    if (!recording) {
      setElapsed(0);
      setSentBadge(false);
      setRecording(true);
      stopCaptureRef.current = startMicCapture({
        onLevel: setLevels,
        onTranscript: (entry) => {
          setCurrentPhrase(entry);
        },
      });
    } else {
      stopCaptureRef.current?.();
      stopCaptureRef.current = null;
      setRecording(false);
      if (autoSend && pairing.connected) {
        await sendTranscriptToDesktop(currentPhrase);
        setSentBadge(true);
        onTranscriptSent();
      }
    }
  }

  return (
    <div className="relative z-10 flex-1 flex flex-col justify-between gap-gutter-md">
      <header className="flex items-center justify-between gap-gutter-sm">
        <div className="inline-flex items-center gap-gutter-sm">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full btn-sapphire bg-primary text-on-primary">
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 12h3l2.5-6 4 12 3.5-8 2.5 2H22" />
            </svg>
          </span>
          <span className="font-headline text-title-md text-on-surface tracking-tight">
            PatterSync
          </span>
        </div>

        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={onOpenPair}
            className="inline-flex items-center gap-gutter-sm px-3 py-1.5 rounded-full glass-tier-3 text-left transition-colors duration-state-change"
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                pairing.connected ? 'bg-emerald emerald-glow' : 'bg-outline'
              }`}
              aria-hidden="true"
            />
            <span className="font-body text-label-sm text-on-surface whitespace-nowrap">
              {pairing.connected
                ? `Connected to ${pairing.desktopName}`
                : 'Disconnected'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label="Open history and settings"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full glass-tier-3 text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              menu
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center gap-gutter-lg py-gutter-md">
        <div className="relative flex items-center justify-center">
          <div
            aria-hidden="true"
            className={`absolute w-60 h-60 rounded-full border border-surface/65 bg-surface/[0.18] backdrop-blur-sm transition-transform duration-300 ${
              recording ? 'scale-105 animate-pulse' : 'scale-100'
            }`}
          />
          <div
            aria-hidden="true"
            className={`absolute w-48 h-48 rounded-full border border-surface/80 bg-surface/[0.26] transition-transform duration-300 ${
              recording ? 'scale-105' : 'scale-100'
            }`}
          />

          <button
            type="button"
            onClick={toggleRecording}
            aria-pressed={recording}
            aria-label={recording ? 'Stop recording' : 'Tap to Speak'}
            className={
              recording
                ? 'relative z-10 w-32 h-32 rounded-full btn-recording bg-error text-on-error inline-flex items-center justify-center transition-transform duration-state-change active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-error/30'
                : 'relative z-10 w-32 h-32 rounded-full btn-sapphire bg-primary text-on-primary inline-flex items-center justify-center transition-transform duration-state-change active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30'
            }
          >
            <span className="material-symbols-outlined text-[48px]" aria-hidden="true">
              {recording ? 'stop' : 'mic'}
            </span>
          </button>
        </div>

        <div className="flex flex-col items-center gap-gutter-sm">
          <p
            className={`font-headline text-headline-md tabular-nums ${
              recording ? 'text-error' : 'text-on-surface'
            }`}
          >
            {recording ? `${formatDuration(elapsed)} • Listening...` : 'Tap to Speak'}
          </p>

          <div
            aria-label="Microphone audio level"
            className="h-7 flex items-center justify-center gap-1.5 px-3 py-1 rounded-full glass-tier-3"
          >
            {levels.map((level, idx) => (
              <span
                key={idx}
                style={{ height: `${Math.round(level * 18)}px` }}
                className={`w-1 rounded-full transition-all duration-100 ${
                  recording ? 'bg-primary' : 'bg-outline'
                }`}
              />
            ))}
          </div>
        </div>
      </main>

      <section
        aria-label="Live transcript preview"
        className="w-full rounded-xl glass-tier-2 p-gutter-lg flex flex-col gap-gutter-sm"
      >
        <p className="font-malayalam text-malayalam-card leading-[1.75] py-0.5 text-on-surface text-pretty">
          {currentPhrase.unicode}
        </p>

        {syncMode === 'karthika' && (
          <code className="font-mono text-mono-sm text-on-surface-variant glass-tier-3 px-3 py-1.5 rounded-DEFAULT break-words">
            {currentPhrase.karthika}
          </code>
        )}

        <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
          {sentBadge && pairing.connected ? (
            <span className="inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-emerald-container text-on-emerald-container">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                check_circle
              </span>
              <span className="font-body text-label-sm">
                Sent to {pairing.desktopName}
              </span>
            </span>
          ) : (
            <span className="font-body text-label-sm text-on-surface-variant">
              {recording ? 'Streaming live audio...' : 'Ready'}
            </span>
          )}

          <span className="font-mono text-mono-sm text-on-surface-variant">
            {syncMode === 'karthika' ? 'ML-TT Karthika' : 'Unicode'}
          </span>
        </div>
      </section>
    </div>
  );
}
