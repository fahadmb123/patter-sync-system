// [ui] Tactile pulsing microphone orb separated from equalizer level updates

import { m } from 'framer-motion';
import { memo } from 'react';
import { MaterialIcon } from './Icons';

interface MicCaptureOrbProps {
  recording: boolean;
  onToggle: () => void;
}

const OUTER_RING_ACTIVE = { scale: [1, 1.09, 1], opacity: [0.55, 0.9, 0.55] };
const OUTER_RING_IDLE = { scale: 1, opacity: 0.65 };
const INNER_RING_ACTIVE = { scale: [1, 1.06, 1], opacity: [0.7, 1, 0.7] };
const INNER_RING_IDLE = { scale: 1, opacity: 0.75 };
const IDLE_TRANSITION = { duration: 0.25 };

/**
 * Concentric glass pulse rings + sapphire/recording tap target isolated from 110ms level updates.
 */
export const MicCaptureOrb = memo(function MicCaptureOrb({
  recording,
  onToggle,
}: MicCaptureOrbProps) {
  return (
    <div className="relative flex items-center justify-center w-44 h-44 sm:w-56 sm:h-56">
      <m.div
        aria-hidden="true"
        animate={recording ? OUTER_RING_ACTIVE : OUTER_RING_IDLE}
        transition={
          recording
            ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
            : IDLE_TRANSITION
        }
        className="absolute inset-0 rounded-full border border-surface/75 bg-surface/20 backdrop-blur-sm will-change-transform"
      />
      <m.div
        aria-hidden="true"
        animate={recording ? INNER_RING_ACTIVE : INNER_RING_IDLE}
        transition={
          recording
            ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
            : IDLE_TRANSITION
        }
        className="absolute inset-4 sm:inset-5 rounded-full border border-surface/85 bg-surface/30 will-change-transform"
      />

      <m.button
        type="button"
        onClick={onToggle}
        whileTap={{ scale: 0.93 }}
        aria-pressed={recording}
        aria-label={recording ? 'Stop recording' : 'Tap to Speak'}
        className={`relative z-10 w-24 h-24 sm:w-32 sm:h-32 rounded-full inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-4 ${
          recording
            ? 'btn-recording bg-error text-on-error focus-visible:ring-error/30'
            : 'btn-sapphire bg-primary text-on-primary focus-visible:ring-primary/30'
        }`}
      >
        <MaterialIcon
          name={recording ? 'stop' : 'mic'}
          className="text-[40px] sm:text-[48px]"
        />
      </m.button>
    </div>
  );
});
