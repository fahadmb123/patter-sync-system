// [screens] Tactile live microphone capture screen reusing shared orb, meter, and transcript card

import { useCallback, useMemo } from 'react';
import { SYNC_MODE_META } from '../data/navigation';
import { useCopyFeedback, useMicSession } from '../hooks';
import { getTranscriptText, type PairingState } from '../lib/bridge';
import type { MobileTranscript, SyncMode } from '../lib/mockData';
import {
  AudioLevelMeter,
  MaterialIcon,
  MicCaptureOrb,
  TranscriptCard,
} from '../components/ui';

interface SpeakScreenProps {
  pairing: PairingState;
  syncMode: SyncMode;
  autoSend: boolean;
  onOpenPair: () => void;
  onTranscriptSent: () => void;
}

function formatDuration(seconds: number): string {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

/**
 * Primary voice-to-desktop capture workspace with isolated 110ms audio level updates.
 */
export function SpeakScreen({
  pairing,
  syncMode,
  autoSend,
  onOpenPair,
  onTranscriptSent,
}: SpeakScreenProps) {
  const {
    recording,
    elapsed,
    levels,
    currentPhrase,
    sentBadge,
    toggleRecording,
    sendCurrentPhrase,
  } = useMicSession({
    pairing,
    autoSend,
    onOpenPair,
    onTranscriptSent,
  });

  const { copiedKey, copy } = useCopyFeedback<'current'>();

  const handleCopy = useCallback(
    (entry: MobileTranscript) => {
      void copy(getTranscriptText(entry, syncMode), 'current');
    },
    [copy, syncMode],
  );

  const handleSend = useCallback(() => {
    void sendCurrentPhrase();
  }, [sendCurrentPhrase]);

  const headerSlot = useMemo(
    () => (
      <div className="flex items-center justify-between gap-2">
        <span className="font-body font-bold text-label-sm text-on-surface-variant">
          Live Malayalam
        </span>
        <span className="px-2.5 py-0.5 rounded-full glass-tier-3 font-mono text-mono-sm text-on-surface">
          {SYNC_MODE_META[syncMode].badgeLabel}
        </span>
      </div>
    ),
    [syncMode],
  );

  const statusSlot = useMemo(() => {
    if (sentBadge && pairing.connected) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-container text-on-emerald-container">
          <MaterialIcon name="check_circle" className="text-[14px]" />
          <span className="font-body font-bold text-label-sm">Sent to Desktop</span>
        </span>
      );
    }

    return (
      <span className="font-body font-semibold text-label-sm text-on-surface-variant">
        {recording ? 'Streaming audio...' : 'Ready to relay'}
      </span>
    );
  }, [pairing.connected, recording, sentBadge]);

  return (
    <div className="relative z-10 flex-1 flex flex-col justify-between gap-4">
      <main className="flex-1 flex flex-col items-center justify-center gap-4 sm:gap-5 py-2">
        <MicCaptureOrb recording={recording} onToggle={toggleRecording} />

        <div className="flex flex-col items-center gap-2.5 text-center">
          <p
            className={`font-headline font-black text-headline-md tracking-[-0.02em] tabular-nums ${
              recording ? 'text-error' : 'text-on-surface'
            }`}
          >
            {recording ? `${formatDuration(elapsed)} • Listening` : 'Tap to Speak'}
          </p>

          <AudioLevelMeter levels={levels} active={recording} />
        </div>
      </main>

      <TranscriptCard
        as="section"
        ariaLabel="Live transcript preview"
        entry={currentPhrase}
        syncMode={syncMode}
        headerSlot={headerSlot}
        statusSlot={statusSlot}
        copied={copiedKey === 'current'}
        sendLabel={pairing.connected ? 'Send' : 'Pair'}
        onCopy={handleCopy}
        onSend={handleSend}
      />
    </div>
  );
}
export default SpeakScreen;
