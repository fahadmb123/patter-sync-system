import { m } from 'framer-motion';
import { memo, useEffect, useState } from 'react';
import { OUTPUT_ENCODING_OPTIONS } from '../../data/desktopConfig';
import type { TranscriptOutputEncoding } from '../../utils/mlttKarthikaConverter';
import {
  ActionButton,
  BrandMarkIcon,
  GlassCard,
  IconButton,
  KarthikaBlock,
  MaterialIcon,
  ScriptNameInput,
  SegmentedControl,
  StatusBadge,
  ToggleSwitch,
  UnicodeTranscript,
} from '../ui';

interface GeminiLiveStageProps {
  committedText: string;
  interimText: string;
  sessionTitle: string;
  karthikaText: string;
  outputEncoding: TranscriptOutputEncoding;
  isSocketConnected: boolean;
  isMobileConnected: boolean;
  isMobileActive: boolean;
  autoCopy: boolean;
  copiedKey: string | null;
  savedBadge: boolean | null;
  onTitleChange: (nextTitle: string) => void;
  onOutputEncodingChange: (encoding: TranscriptOutputEncoding) => void;
  onToggleAutoCopy: (enabled: boolean) => void;
  onOpenPairing: () => void;
  onClear: () => void;
  onSave: () => void;
  onCopyActive: () => void;
}

const WAVE_BAR_COUNT = 20;
const IDLE_BARS: readonly number[] = Array(WAVE_BAR_COUNT).fill(0.2);

const LiveAudioWave = memo(function LiveAudioWave({ active }: { active: boolean }) {
  const [levels, setLevels] = useState<readonly number[]>(IDLE_BARS);

  useEffect(() => {
    if (!active) {
      setLevels(IDLE_BARS);
      return;
    }

    const timer = window.setInterval(() => {
      const now = Date.now();
      setLevels(
        Array.from({ length: WAVE_BAR_COUNT }, (_, idx) => {
          const centerDist = Math.abs(idx - (WAVE_BAR_COUNT - 1) / 2) / (WAVE_BAR_COUNT / 2);
          const envelope = 1 - centerDist * 0.45;
          const wave = Math.sin(now / 150 + idx * 0.55) * 0.35 + 0.55;
          return Math.max(0.2, Math.min(1, wave * envelope + Math.random() * 0.16));
        }),
      );
    }, 110);

    return () => window.clearInterval(timer);
  }, [active]);

  return (
    <div
      aria-label="Live Android microphone waveform"
      className="h-9 flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-full glass-tier-3"
    >
      {levels.map((level, idx) => (
        <span
          key={idx}
          style={{ transform: `scaleY(${level.toFixed(2)})` }}
          className={`w-1 h-6 origin-center will-change-transform rounded-full transition-[transform,background-color] duration-100 ${
            active ? 'bg-primary' : 'bg-outline'
          }`}
        />
      ))}
    </div>
  );
});

export const GeminiLiveStage = memo(function GeminiLiveStage({
  committedText,
  interimText,
  sessionTitle,
  karthikaText,
  outputEncoding,
  isSocketConnected,
  isMobileConnected,
  isMobileActive,
  autoCopy,
  copiedKey,
  savedBadge,
  onTitleChange,
  onOutputEncodingChange,
  onToggleAutoCopy,
  onOpenPairing,
  onClear,
  onSave,
  onCopyActive,
}: GeminiLiveStageProps) {
  const hasAnyText = Boolean(committedText.trim() || interimText.trim());
  const stageStatusLabel = !isSocketConnected
    ? 'Disconnected'
    : isMobileActive
      ? 'Mobile Connected • Listening...'
      : isMobileConnected
        ? 'Mobile Connected'
        : 'Waiting for Mobile...';

  const statusTone =
    isMobileActive || isMobileConnected
      ? 'emerald'
      : isSocketConnected
        ? 'primary'
        : 'muted';

  return (
    <m.div
      initial={{ opacity: 0, scale: 0.99 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="flex-1 min-h-0 flex flex-col"
    >
      <GlassCard
        as="section"
        variant="tier-2"
        aria-label="Live Malayalam speech stream"
        className="relative flex-1 overflow-hidden rounded-xl p-4 sm:p-6 xl:p-8 2xl:p-10 [@media(max-height:700px)]:p-4 min-h-[300px] sm:min-h-[340px] flex flex-col justify-between gap-3 sm:gap-5 [@media(max-height:700px)]:gap-2.5"
      >
        <m.div
          aria-hidden="true"
          animate={
            isMobileActive
              ? { opacity: [0.65, 1, 0.65], scale: [1, 1.04, 1] }
              : { opacity: 0.3, scale: 1 }
          }
          transition={
            isMobileActive
              ? { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.3 }
          }
          className="pointer-events-none absolute inset-x-0 bottom-0 h-56 gemini-bottom-aura will-change-transform"
        />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BrandMarkIcon className="w-5 h-5 shrink-0" />
            <button
              type="button"
              onClick={onOpenPairing}
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full"
            >
              <StatusBadge
                label={stageStatusLabel}
                tone={statusTone}
                pulse={isMobileActive || (isSocketConnected && !isMobileConnected)}
              />
            </button>
            <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full glass-tier-3 font-mono text-[11px] font-medium text-on-surface-variant">
              {outputEncoding === 'karthika' ? 'ISM 3.00 · ML-TTKarthika' : 'Unicode Malayalam'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl
              options={OUTPUT_ENCODING_OPTIONS}
              value={outputEncoding}
              onChange={onOutputEncodingChange}
              ariaLabel="Output encoding format"
            />

            <div className="hidden sm:flex items-center px-3 py-1 rounded-full glass-tier-3">
              <ToggleSwitch
                compact
                checked={autoCopy}
                onChange={onToggleAutoCopy}
                label="Auto-copy"
              />
            </div>

            <IconButton
              icon="qr_code_2"
              size="xs"
              ariaLabel="Pair mobile device"
              title="Pair phone via QR or code"
              onClick={onOpenPairing}
            />

            <IconButton
              icon="backspace"
              size="xs"
              disabled={!hasAnyText}
              ariaLabel="Clear transcript"
              title="Clear"
              onClick={onClear}
            />
          </div>
        </div>

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center gap-3 sm:gap-5 xl:gap-6 [@media(max-height:700px)]:gap-2.5 py-1 sm:py-2">
          <div className="flex flex-col items-center gap-2.5 sm:gap-3.5">
            <div className="relative flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28 xl:w-32 xl:h-32 2xl:w-36 2xl:h-36 [@media(max-height:700px)]:w-24 [@media(max-height:700px)]:h-24">
              <m.div
                aria-hidden="true"
                animate={
                  isMobileActive
                    ? { scale: [1, 1.18, 1], opacity: [0.35, 0.72, 0.35] }
                    : { scale: 1, opacity: 0.25 }
                }
                transition={
                  isMobileActive
                    ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.25 }
                }
                className="absolute inset-0 rounded-full bg-bloom-blue/50 blur-xl will-change-transform"
              />
              <m.div
                aria-hidden="true"
                animate={
                  isMobileActive
                    ? { scale: [1, 1.09, 1], opacity: [0.55, 0.9, 0.55] }
                    : { scale: 1, opacity: 0.45 }
                }
                transition={
                  isMobileActive
                    ? { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.25 }
                }
                className="absolute inset-2 rounded-full border border-surface/85 bg-surface/25 will-change-transform"
              />

              <div
                aria-label={isMobileActive ? 'Mobile microphone active' : 'Mobile microphone idle'}
                className={`relative z-10 w-[72px] h-[72px] sm:w-24 sm:h-24 2xl:w-28 2xl:h-28 [@media(max-height:700px)]:w-[74px] [@media(max-height:700px)]:h-[74px] rounded-full gemini-live-orb text-on-primary inline-flex items-center justify-center ${
                  isMobileActive ? '' : 'opacity-75 grayscale-[30%]'
                }`}
              >
                <MaterialIcon
                  name={isMobileActive ? 'graphic_eq' : 'mic_none'}
                  className="text-[30px] sm:text-[36px] 2xl:text-[42px] [@media(max-height:700px)]:text-[30px]"
                />
              </div>
            </div>

            <LiveAudioWave active={isMobileActive} />
          </div>

          <div className="w-full max-w-4xl 2xl:max-w-5xl min-h-[72px] sm:min-h-[96px] flex flex-col items-center justify-center gap-2.5 sm:gap-3 px-2">
            {outputEncoding === 'karthika' ? (
              <div className="w-full max-w-3xl flex flex-col gap-2.5 text-left">
                <KarthikaBlock
                  code={karthikaText}
                  unicodeText={[committedText.trim(), interimText.trim()].filter(Boolean).join(' ')}
                  label="ISM · ML-TTKarthika Output"
                />
                {hasAnyText && (
                  <UnicodeTranscript
                    committedText={committedText}
                    interimText={interimText}
                    variant="subtle"
                  />
                )}
              </div>
            ) : (
              <UnicodeTranscript
                committedText={committedText}
                interimText={interimText}
                variant="hero"
                placeholder={
                  isMobileConnected
                    ? 'Listening for Malayalam speech from your mobile device...'
                    : 'Pair your mobile phone using the code or QR icon to stream Malayalam...'
                }
              />
            )}
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5">
          <ScriptNameInput
            value={sessionTitle}
            onChange={onTitleChange}
            placeholder="Name this script (optional)..."
            ariaLabel="Live script name"
            compact
            className="w-full sm:w-64"
          />

          <div className="rounded-full glass-tier-3 p-1.5 flex flex-wrap items-center justify-center gap-2">
            <ActionButton
              variant="glass"
              size="sm"
              disabled={!hasAnyText}
              icon={<MaterialIcon name="backspace" className="text-[16px]" />}
              onClick={onClear}
            >
              Clear
            </ActionButton>

            <ActionButton
              variant="glass"
              size="sm"
              disabled={!hasAnyText}
              icon={<MaterialIcon name="bookmark_add" className="text-[16px]" />}
              onClick={onSave}
            >
              {savedBadge ? 'Saved!' : 'Save'}
            </ActionButton>

            <ActionButton
              variant="primary"
              size="sm"
              disabled={!hasAnyText}
              icon={<MaterialIcon name="content_copy" className="text-[16px]" />}
              onClick={onCopyActive}
            >
              {copiedKey === 'active'
                ? 'Copied!'
                : outputEncoding === 'karthika'
                  ? 'Copy ISM (ML-TT)'
                  : 'Copy'}
            </ActionButton>
          </div>
        </div>
      </GlassCard>
    </m.div>
  );
});
