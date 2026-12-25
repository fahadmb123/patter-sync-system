import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { MobileHeader } from '../components/MobileHeader';
import {
  copyToClipboard,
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
  const [levels, setLevels] = useState<number[]>(() => Array(14).fill(0.22));
  const [currentPhrase, setCurrentPhrase] = useState<MobileTranscript>(
    MOCK_LIVE_STREAM[0],
  );
  const [sentBadge, setSentBadge] = useState(true);
  const [copied, setCopied] = useState(false);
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
        onLevel: (incoming) => {
          const padded =
            incoming.length >= 14
              ? incoming.slice(0, 14)
              : [...incoming, incoming[0] ?? 0.25, incoming[1] ?? 0.25];
          setLevels(padded);
        },
        onTranscript: (entry) => {
          setCurrentPhrase(entry);
        },
      });
    } else {
      stopCaptureRef.current?.();
      stopCaptureRef.current = null;
      setLevels(Array(14).fill(0.22));
      setRecording(false);
      if (autoSend && pairing.connected) {
        await sendTranscriptToDesktop(currentPhrase);
        setSentBadge(true);
        onTranscriptSent();
      }
    }
  }

  async function handleCopyCurrent() {
    const value =
      syncMode === 'karthika' ? currentPhrase.karthika : currentPhrase.unicode;
    await copyToClipboard(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  async function handleManualSend() {
    if (!pairing.connected) {
      onOpenPair();
      return;
    }
    await sendTranscriptToDesktop(currentPhrase);
    setSentBadge(true);
    onTranscriptSent();
  }

  return (
    <div className="relative z-10 flex-1 flex flex-col justify-between gap-4">
      <MobileHeader
        pairing={pairing}
        onOpenPair={onOpenPair}
        onOpenDrawer={onOpenDrawer}
      />

      {/* Center Tactile Mic Capture Stage */}
      <main className="flex-1 flex flex-col items-center justify-center gap-5 py-2">
        <div className="relative flex items-center justify-center w-52 h-52 sm:w-56 sm:h-56">
          <motion.div
            aria-hidden="true"
            animate={
              recording
                ? { scale: [1, 1.09, 1], opacity: [0.55, 0.9, 0.55] }
                : { scale: 1, opacity: 0.65 }
            }
            transition={
              recording
                ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.25 }
            }
            className="absolute inset-0 rounded-full border border-surface/75 bg-surface/20 backdrop-blur-sm"
          />
          <motion.div
            aria-hidden="true"
            animate={
              recording
                ? { scale: [1, 1.06, 1], opacity: [0.7, 1, 0.7] }
                : { scale: 1, opacity: 0.75 }
            }
            transition={
              recording
                ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.25 }
            }
            className="absolute inset-5 rounded-full border border-surface/85 bg-surface/30"
          />

          <motion.button
            type="button"
            onClick={toggleRecording}
            whileTap={{ scale: 0.93 }}
            aria-pressed={recording}
            aria-label={recording ? 'Stop recording' : 'Tap to Speak'}
            className={
              recording
                ? 'relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full btn-recording bg-error text-on-error inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-error/30'
                : 'relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full btn-sapphire bg-primary text-on-primary inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30'
            }
          >
            <span className="material-symbols-outlined text-[44px] sm:text-[48px]" aria-hidden="true">
              {recording ? 'stop' : 'mic'}
            </span>
          </motion.button>
        </div>

        <div className="flex flex-col items-center gap-2.5 text-center">
          <p
            className={`font-headline font-black text-headline-md tracking-[-0.02em] tabular-nums ${
              recording ? 'text-error' : 'text-on-surface'
            }`}
          >
            {recording ? `${formatDuration(elapsed)} • Listening` : 'Tap to Speak'}
          </p>

          <div
            aria-label="Microphone audio level"
            className="h-8 flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full glass-tier-3"
          >
            {levels.map((level, idx) => (
              <span
                key={idx}
                style={{ height: `${Math.max(5, Math.round(level * 20))}px` }}
                className={`w-1 rounded-full transition-all duration-100 ${
                  recording ? 'bg-primary' : 'bg-outline'
                }`}
              />
            ))}
          </div>
        </div>
      </main>

      {/* Live Malayalam Preview Sheet */}
      <section
        aria-label="Live transcript preview"
        className="w-full rounded-2xl glass-tier-2 p-4 sm:p-5 flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-body font-bold text-label-sm text-on-surface-variant">
            Live Malayalam
          </span>
          <span className="px-2.5 py-0.5 rounded-full glass-tier-3 font-mono text-mono-sm text-on-surface">
            {syncMode === 'karthika' ? 'ML-TT Karthika' : 'Unicode'}
          </span>
        </div>

        <p className="font-malayalam text-malayalam-card leading-[1.75] py-0.5 text-on-surface text-pretty">
          {currentPhrase.unicode}
        </p>

        {syncMode === 'karthika' && (
          <code className="font-mono text-mono-sm text-primary glass-tier-3 px-3 py-2 rounded-DEFAULT break-words">
            {currentPhrase.karthika}
          </code>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-surface/70">
          {sentBadge && pairing.connected ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-container text-on-emerald-container">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                check_circle
              </span>
              <span className="font-body font-bold text-label-sm">
                Sent to Desktop
              </span>
            </span>
          ) : (
            <span className="font-body font-semibold text-label-sm text-on-surface-variant">
              {recording ? 'Streaming audio...' : 'Ready to relay'}
            </span>
          )}

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={handleCopyCurrent}
              className="min-h-[36px] px-3 py-1.5 rounded-full glass-tier-3 font-body font-bold text-label-sm text-on-surface"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={handleManualSend}
              className="min-h-[36px] px-3.5 py-1.5 rounded-full btn-sapphire bg-primary text-on-primary font-body font-bold text-label-sm"
            >
              {pairing.connected ? 'Send' : 'Pair'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
