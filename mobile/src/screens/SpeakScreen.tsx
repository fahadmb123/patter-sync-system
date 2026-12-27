import { useCallback, useMemo } from 'react';
import {
  AudioLevelMeter,
  GlassCard,
  MaterialIcon,
  MicCaptureOrb,
  StatusDot,
  TranscriptCard,
} from '../components/ui';
import { SYNC_MODE_META } from '../data/navigation';
import { useCopyFeedback } from '../hooks';
import { getTranscriptText, type PairingState } from '../lib/bridge';
import type { MobileTranscript, SyncMode } from '../lib/mockData';

interface SpeakScreenProps {
  pairing: PairingState;
  syncMode: SyncMode;
  isRecording: boolean;
  isSocketConnected: boolean;
  isLaptopConnected: boolean;
  elapsed: number;
  levels: readonly number[];
  liveInterimText: string;
  lastRecognizedText: string;
  currentPhrase: MobileTranscript;
  sentBadge: boolean;
  errorMessage: string | null;
  onToggleMic: () => Promise<void> | void;
  onSendCurrentPhrase: () => Promise<void> | void;
  onClearError: () => void;
  onOpenPair: () => void;
}

function formatDuration(seconds: number): string {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function SpeakScreen({
  pairing,
  syncMode,
  isRecording,
  isSocketConnected,
  isLaptopConnected,
  elapsed,
  levels,
  liveInterimText,
  lastRecognizedText,
  currentPhrase,
  sentBadge,
  errorMessage,
  onToggleMic,
  onSendCurrentPhrase,
  onClearError,
  onOpenPair,
}: SpeakScreenProps) {
  const { copiedKey, copy } = useCopyFeedback<'current'>();

  const handleCopy = useCallback(
    (entry: MobileTranscript) => {
      void copy(getTranscriptText(entry, syncMode), 'current');
    },
    [copy, syncMode],
  );

  const handleSend = useCallback(() => {
    if (!pairing.connected) {
      onOpenPair();
      return;
    }
    void onSendCurrentPhrase();
  }, [onOpenPair, onSendCurrentPhrase, pairing.connected]);

  const handleToggle = useCallback(() => {
    if (!pairing.connected) {
      onOpenPair();
      return;
    }
    void onToggleMic();
  }, [onOpenPair, onToggleMic, pairing.connected]);

  const isPairedHealthy = Boolean(pairing.pairingCode) && pairing.connected && isSocketConnected;

  const connectionBadgeLabel = !pairing.pairingCode
    ? 'Tap to Pair with Laptop'
    : !isSocketConnected
      ? 'Disconnected'
      : isRecording
        ? 'Listening...'
        : isLaptopConnected
          ? `Connected to Laptop (${pairing.pairingCode})`
          : pairing.connected
            ? `Waiting for Laptop (${pairing.pairingCode})`
            : 'Reconnecting...';

  const headerSlot = useMemo(
    () => (
      <div className="flex items-center justify-between gap-2">
        <span className="font-body font-bold text-label-sm text-on-surface-variant">
          {liveInterimText
            ? 'Live Malayalam'
            : lastRecognizedText
              ? 'Last Recognized'
              : 'Malayalam Preview'}
        </span>
        <span className="px-2.5 py-0.5 rounded-full glass-tier-3 font-mono text-mono-sm text-on-surface">
          {SYNC_MODE_META[syncMode].badgeLabel}
        </span>
      </div>
    ),
    [lastRecognizedText, liveInterimText, syncMode],
  );

  const statusSlot = useMemo(() => {
    if (isRecording) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary-container">
          <StatusDot connected />
          <span className="font-body font-bold text-label-sm">Listening...</span>
        </span>
      );
    }

    if (sentBadge && isPairedHealthy) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-container text-on-emerald-container">
          <MaterialIcon name="check_circle" className="text-[14px]" />
          <span className="font-body font-bold text-label-sm">Synced to Laptop</span>
        </span>
      );
    }

    return (
      <span className="font-body font-semibold text-label-sm text-on-surface-variant">
        {isPairedHealthy
          ? isLaptopConnected
            ? 'Connected to Laptop'
            : 'Waiting for Laptop...'
          : 'Pair required to stream'}
      </span>
    );
  }, [isLaptopConnected, isPairedHealthy, isRecording, sentBadge]);

  return (
    <div className="relative z-10 flex-1 flex flex-col justify-between gap-4">
      <main className="flex-1 flex flex-col items-center justify-center gap-4 sm:gap-5 py-2">
        <button
          type="button"
          onClick={onOpenPair}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-tier-3 transition-colors duration-state-change"
        >
          <StatusDot connected={isPairedHealthy && isLaptopConnected} />
          <span className="font-body font-bold text-label-sm text-on-surface">
            {connectionBadgeLabel}
          </span>
        </button>

        <MicCaptureOrb recording={isRecording} onToggle={handleToggle} />

        <div className="flex flex-col items-center gap-2.5 text-center">
          <p
            className={`font-headline font-black text-headline-md tracking-[-0.02em] tabular-nums ${
              isRecording ? 'text-error' : 'text-on-surface'
            }`}
          >
            {isRecording
              ? `${formatDuration(elapsed)} • Tap Stop to End`
              : pairing.connected
                ? 'Tap Mic to Speak'
                : 'Pair Laptop First'}
          </p>

          <AudioLevelMeter levels={levels} active={isRecording} />
        </div>

        {errorMessage && (
          <GlassCard
            variant="tier-3"
            className="w-full rounded-2xl px-3.5 py-2.5 border border-error/30 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 min-w-0">
              <MaterialIcon name="error" className="text-[18px] text-error shrink-0" />
              <span className="font-body text-label-sm text-error break-words">
                {errorMessage}
              </span>
            </div>
            <button
              type="button"
              onClick={onClearError}
              className="font-body text-label-sm font-bold text-on-surface-variant hover:text-on-surface shrink-0"
            >
              Dismiss
            </button>
          </GlassCard>
        )}
      </main>

      <TranscriptCard
        as="section"
        ariaLabel="Live Malayalam transcript preview"
        entry={currentPhrase}
        syncMode={syncMode}
        headerSlot={headerSlot}
        statusSlot={statusSlot}
        isLive={Boolean(liveInterimText)}
        placeholder={
          pairing.connected
            ? 'Tap the mic button above and speak in Malayalam to stream live to your laptop.'
            : 'Pair with PatterSync Desktop using QR or the 6-character code to stream live speech.'
        }
        copied={copiedKey === 'current'}
        sendLabel={pairing.connected ? 'Send' : 'Pair'}
        onCopy={handleCopy}
        onSend={handleSend}
      />
    </div>
  );
}

export default SpeakScreen;
