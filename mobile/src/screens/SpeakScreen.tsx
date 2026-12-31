import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AudioLevelMeter,
  GlassCard,
  MaterialIcon,
  MicCaptureOrb,
  SegmentedControl,
  StatusDot,
  TranscriptCard,
} from '../components/ui';
import { MOBILE_ENCODING_OPTIONS } from '../data/navigation';
import { useCopyFeedback } from '../hooks';
import { getTranscriptText, type PairingState } from '../lib/bridge';
import type { MobileTranscript, SyncMode } from '../lib/mockData';
import { buildMlttKarthikaClipboardPayload } from '../utils/mlttKarthikaConverter';

interface SpeakScreenProps {
  pairing: PairingState;
  syncMode: SyncMode;
  historyCount: number;
  isRecording: boolean;
  isSocketConnected: boolean;
  isLaptopConnected: boolean;
  liveInterimText: string;
  sessionTitle: string;
  currentPhrase: MobileTranscript;
  sentBadge: boolean;
  savedBadge: boolean | null;
  errorMessage: string | null;
  subscribeLevels: (listener: (levels: readonly number[]) => void) => () => void;
  onToggleMic: () => Promise<void> | void;
  onTitleChange: (nextTitle: string) => void;
  onSyncModeChange: (mode: SyncMode) => void;
  onSaveSession: () => Promise<void> | void;
  onClearDraft: () => void;
  onOpenHistory: () => void;
  onClearError: () => void;
  onOpenPair: () => void;
}

function formatDuration(seconds: number): string {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

const RecordingClock = memo(function RecordingClock({
  isRecording,
  hasPairingCode,
}: {
  isRecording: boolean;
  hasPairingCode: boolean;
}) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!isRecording) {
      setElapsed(0);
      return;
    }

    const timer = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRecording]);

  return (
    <p
      className={`font-headline font-black text-headline-md tracking-[-0.02em] tabular-nums ${
        isRecording ? 'text-error' : 'text-on-surface'
      }`}
    >
      {isRecording
        ? `${formatDuration(elapsed)} • Tap Stop to End`
        : hasPairingCode
          ? 'Tap Mic to Speak'
          : 'Pair Laptop First'}
    </p>
  );
});

export const SpeakScreen = memo(function SpeakScreen({
  pairing,
  syncMode,
  historyCount,
  isRecording,
  isSocketConnected,
  isLaptopConnected,
  liveInterimText,
  sessionTitle,
  currentPhrase,
  sentBadge,
  savedBadge,
  errorMessage,
  subscribeLevels,
  onToggleMic,
  onTitleChange,
  onSyncModeChange,
  onSaveSession,
  onClearDraft,
  onOpenHistory,
  onClearError,
  onOpenPair,
}: SpeakScreenProps) {
  const { copiedKey, copy } = useCopyFeedback<'current'>();

  const handleCopy = useCallback(
    (entry: MobileTranscript) => {
      if (syncMode === 'karthika' && entry.unicode.trim()) {
        const rich = buildMlttKarthikaClipboardPayload(entry.unicode);
        void copy(rich.text, 'current', { html: rich.html });
        return;
      }
      void copy(getTranscriptText(entry, syncMode), 'current');
    },
    [copy, syncMode],
  );

  const handleSave = useCallback(() => {
    void onSaveSession();
  }, [onSaveSession]);

  const handleToggle = useCallback(() => {
    if (!pairing.pairingCode) {
      onOpenPair();
      return;
    }
    void onToggleMic();
  }, [onOpenPair, onToggleMic, pairing.pairingCode]);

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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-body font-bold text-label-sm text-on-surface-variant">
            {liveInterimText
              ? 'Live Malayalam'
              : currentPhrase.unicode.trim()
                ? 'Live Draft'
                : 'Malayalam Preview'}
          </span>
          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full glass-tier-3 font-body font-bold text-label-sm text-on-surface hover:text-primary"
          >
            <MaterialIcon name="history" className="text-[14px]" />
            <span>{historyCount > 0 ? `History (${historyCount})` : 'History'}</span>
          </button>
        </div>

        <div className="w-[152px]">
          <SegmentedControl
            options={MOBILE_ENCODING_OPTIONS}
            value={syncMode}
            onChange={onSyncModeChange}
            ariaLabel="Output encoding mode"
          />
        </div>
      </div>
    ),
    [
      currentPhrase.unicode,
      historyCount,
      liveInterimText,
      onOpenHistory,
      onSyncModeChange,
      syncMode,
    ],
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

    if (savedBadge) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-container text-on-emerald-container">
          <MaterialIcon name="bookmark_added" className="text-[14px]" />
          <span className="font-body font-bold text-label-sm">
            {isPairedHealthy ? 'Saved on Both' : 'Saved Locally'}
          </span>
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
          : 'Draft saved locally'}
      </span>
    );
  }, [isLaptopConnected, isPairedHealthy, isRecording, savedBadge, sentBadge]);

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
          <RecordingClock
            isRecording={isRecording}
            hasPairingCode={Boolean(pairing.pairingCode)}
          />

          <AudioLevelMeter subscribeLevels={subscribeLevels} active={isRecording} />
        </div>

        {errorMessage && (
          <GlassCard
            variant="tier-3"
            className="w-full rounded-2xl px-3.5 py-2.5 border border-error/30 flex items-start justify-between gap-2.5"
          >
            <div className="flex items-start gap-2 min-w-0 flex-1">
              <MaterialIcon name="error" className="text-[18px] text-error shrink-0 mt-0.5" />
              <span className="min-w-0 flex-1 font-body text-label-sm text-error break-words leading-relaxed">
                {errorMessage}
              </span>
            </div>
            <button
              type="button"
              onClick={onClearError}
              className="font-body text-label-sm font-bold text-on-surface-variant hover:text-on-surface shrink-0 pt-0.5"
            >
              Dismiss
            </button>
          </GlassCard>
        )}
      </main>

      <TranscriptCard
        as="section"
        ariaLabel="Live Malayalam transcript draft"
        entry={currentPhrase}
        syncMode={syncMode}
        headerSlot={headerSlot}
        titleValue={sessionTitle}
        onTitleChange={onTitleChange}
        statusSlot={statusSlot}
        isLive={Boolean(liveInterimText)}
        placeholder={
          pairing.pairingCode
            ? 'Tap the mic button above and speak in Malayalam to stream live to your laptop.'
            : 'Pair with PatterSync Desktop using QR or the 6-character code to stream live speech.'
        }
        copied={copiedKey === 'current'}
        sent={Boolean(savedBadge)}
        sendLabel="Save"
        sentLabel="Saved!"
        sendIcon={<MaterialIcon name="bookmark_add" className="text-[16px]" />}
        onCopy={handleCopy}
        onSend={handleSave}
        onClear={onClearDraft}
      />
    </div>
  );
});

export default SpeakScreen;
