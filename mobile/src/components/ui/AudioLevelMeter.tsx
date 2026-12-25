// [ui] GPU-composited audio waveform level meter using transform scaleY

import { memo } from 'react';

interface AudioLevelMeterProps {
  levels: readonly number[];
  active: boolean;
}

/**
 * Equalizer pill using transform-only vertical scaling to prevent layout recalculation during streaming.
 */
export const AudioLevelMeter = memo(function AudioLevelMeter({
  levels,
  active,
}: AudioLevelMeterProps) {
  return (
    <div
      aria-label="Microphone audio level"
      className="h-8 flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full glass-tier-3"
    >
      {levels.map((level, idx) => (
        <span
          key={idx}
          style={{ transform: `scaleY(${Math.max(0.25, level).toFixed(2)})` }}
          className={`w-1 h-5 origin-center will-change-transform rounded-full transition-[transform,background-color] duration-100 ${
            active ? 'bg-primary' : 'bg-outline'
          }`}
        />
      ))}
    </div>
  );
});
