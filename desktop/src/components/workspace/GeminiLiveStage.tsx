// [workspace] Cinematic Gemini Live style real-time mobile-to-PC Malayalam voice stage

import { AnimatePresence, m } from 'framer-motion';
import { memo, useEffect, useState } from 'react';
import {
  ActionButton,
  GlassCard,
  IconButton,
  MaterialIcon,
  StatusBadge,
  ToggleSwitch,
} from '../ui';

interface GeminiLiveStageProps {
  phraseId: string;
  listening: boolean;
  cleared: boolean;
  unicodeText: string;
  karthikaText: string;
  autoCopy: boolean;
  copiedKey: 'unicode' | 'karthika' | null;
  savedBadge: boolean | null;
  onToggleListening: () => void;
  onToggleAutoCopy: (enabled: boolean) => void;
  onCycleSample: () => void;
  onToggleCleared: () => void;
  onSave: () => void;
  onCopyUnicode: () => void;
  onCopyKarthika: () => void;
}

const WAVE_BAR_COUNT = 20;
const IDLE_BARS: readonly number[] = Array(WAVE_BAR_COUNT).fill(0.2);

/** Isolated audio visualizer updating bars via GPU scaleY without re-rendering parent text. */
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

/**
 * Full-width ambient voice display presenting real-time spoken Malayalam in a Gemini Live stage.
 */
export const GeminiLiveStage = memo(function GeminiLiveStage({
  phraseId,
  listening,
  cleared,
  unicodeText,
  karthikaText,
  autoCopy,
  copiedKey,
  savedBadge,
  onToggleListening,
  onToggleAutoCopy,
  onCycleSample,
  onToggleCleared,
  onSave,
  onCopyUnicode,
  onCopyKarthika,
}: GeminiLiveStageProps) {
  return (
    <m.div
      initial={{ opacity: 0, scale: 0.99 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      <GlassCard
        as="section"
        variant="tier-2"
        aria-label="Gemini Live Malayalam speech stream"
        className="relative overflow-hidden rounded-xl p-5 sm:p-8 2xl:p-10 min-h-[380px] sm:min-h-[430px] xl:min-h-[480px] 2xl:min-h-[560px] flex flex-col justify-between gap-6"
      >
        {/* Bottom Atmospheric Gemini Aura Glow */}
        <m.div
          aria-hidden="true"
          animate={
            listening
              ? { opacity: [0.65, 1, 0.65], scale: [1, 1.04, 1] }
              : { opacity: 0.3, scale: 1 }
          }
          transition={
            listening
              ? { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.3 }
          }
          className="pointer-events-none absolute inset-x-0 bottom-0 h-56 gemini-bottom-aura will-change-transform"
        />

        {/* Top Minimal Status Strip */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <StatusBadge
              label={listening ? 'Android Mic Live' : 'Stream Paused'}
              tone={listening ? 'emerald' : 'muted'}
              pulse={listening}
            />
            <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full glass-tier-3 font-mono text-[11px] font-medium text-on-surface-variant">
              Real-Time Stream
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center px-3 py-1 rounded-full glass-tier-3">
              <ToggleSwitch
                compact
                checked={autoCopy}
                onChange={onToggleAutoCopy}
                label="Auto-copy"
              />
            </div>

            <IconButton
              icon="skip_next"
              size="xs"
              ariaLabel="Simulate next spoken phrase"
              title="Next sample phrase"
              onClick={onCycleSample}
            />
            <IconButton
              icon={cleared ? 'refresh' : 'backspace'}
              size="xs"
              ariaLabel={cleared ? 'Restore live caption' : 'Clear live caption'}
              title={cleared ? 'Restore' : 'Clear'}
              onClick={onToggleCleared}
            />
          </div>
        </div>

        {/* Center Voice Aura Orb + Live Malayalam Caption */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center gap-5 xl:gap-6 py-2">
          <div className="flex flex-col items-center gap-3.5">
            <div className="relative flex items-center justify-center w-28 h-28 sm:w-32 sm:h-32 2xl:w-36 2xl:h-36">
              <m.div
                aria-hidden="true"
                animate={
                  listening
                    ? { scale: [1, 1.18, 1], opacity: [0.35, 0.72, 0.35] }
                    : { scale: 1, opacity: 0.25 }
                }
                transition={
                  listening
                    ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.25 }
                }
                className="absolute inset-0 rounded-full bg-bloom-blue/50 blur-xl will-change-transform"
              />
              <m.div
                aria-hidden="true"
                animate={
                  listening
                    ? { scale: [1, 1.09, 1], opacity: [0.55, 0.9, 0.55] }
                    : { scale: 1, opacity: 0.45 }
                }
                transition={
                  listening
                    ? { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.25 }
                }
                className="absolute inset-2 rounded-full border border-surface/85 bg-surface/25 will-change-transform"
              />

              <m.button
                type="button"
                whileTap={{ scale: 0.93 }}
                onClick={onToggleListening}
                aria-pressed={listening}
                aria-label={listening ? 'Pause live relay' : 'Resume live relay'}
                className={`relative z-10 w-20 h-20 sm:w-24 sm:h-24 2xl:w-28 2xl:h-28 rounded-full gemini-live-orb text-on-primary inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/35 ${
                  listening ? '' : 'opacity-75 grayscale-[30%]'
                }`}
              >
                <MaterialIcon
                  name={listening ? 'graphic_eq' : 'mic_off'}
                  className="text-[36px] 2xl:text-[42px]"
                />
              </m.button>
            </div>

            <LiveAudioWave active={listening} />
          </div>

          {/* Animated Large Malayalam Captions */}
          <div className="w-full max-w-4xl 2xl:max-w-5xl min-h-[90px] sm:min-h-[112px] flex flex-col items-center justify-center gap-3 px-2">
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={cleared ? 'live-empty' : phraseId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="flex flex-col items-center gap-3 w-full"
              >
                {unicodeText ? (
                  <p className="font-malayalam font-semibold text-[26px] sm:text-[32px] xl:text-[38px] 2xl:text-[44px] leading-[1.7] py-1 text-on-surface text-pretty">
                    {unicodeText}
                  </p>
                ) : (
                  <p className="font-body text-body-lg 2xl:text-xl text-on-surface-variant/75">
                    Listening for Malayalam speech from your Android device...
                  </p>
                )}

                {karthikaText && (
                  <div className="inline-flex flex-wrap items-center justify-center gap-2 max-w-full px-4 py-1.5 rounded-full glass-tier-3">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-container text-on-emerald-container font-body font-semibold text-[11px] shrink-0">
                      ML-TT Karthika
                    </span>
                    <code className="font-mono text-xs sm:text-sm text-primary truncate max-w-[260px] sm:max-w-[560px] 2xl:max-w-[760px]">
                      {karthikaText}
                    </code>
                  </div>
                )}
              </m.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom Gemini Control Pill Dock */}
        <div className="relative z-10 flex justify-center">
          <div className="rounded-full glass-tier-3 p-1.5 flex flex-wrap items-center justify-center gap-2">
            <ActionButton
              variant="glass"
              size="sm"
              icon={<MaterialIcon name={listening ? 'pause' : 'play_arrow'} className="text-[16px]" />}
              onClick={onToggleListening}
            >
              {listening ? 'Pause' : 'Resume'}
            </ActionButton>

            <ActionButton
              variant="glass"
              size="sm"
              disabled={!unicodeText}
              icon={<MaterialIcon name="bookmark_add" className="text-[16px]" />}
              onClick={onSave}
            >
              {savedBadge ? 'Saved!' : 'Save'}
            </ActionButton>

            <ActionButton
              variant="glass"
              size="sm"
              disabled={!unicodeText}
              icon={<MaterialIcon name="content_copy" className="text-[16px]" />}
              onClick={onCopyUnicode}
            >
              {copiedKey === 'unicode' ? 'Copied Unicode' : 'Copy Unicode'}
            </ActionButton>

            <ActionButton
              variant="primary"
              size="sm"
              disabled={!karthikaText}
              icon={<MaterialIcon name="content_copy" className="text-[16px]" />}
              onClick={onCopyKarthika}
            >
              {copiedKey === 'karthika' ? 'Copied ML-TT!' : 'Copy ML-TT Karthika'}
            </ActionButton>
          </div>
        </div>
      </GlassCard>
    </m.div>
  );
});
