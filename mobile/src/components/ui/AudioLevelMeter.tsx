import { memo, useEffect, useRef } from 'react';
import { IDLE_AUDIO_LEVELS } from '../../lib/bridge';

interface AudioLevelMeterProps {
  levels?: readonly number[];
  subscribeLevels?: (listener: (levels: readonly number[]) => void) => () => void;
  active: boolean;
}

export const AudioLevelMeter = memo(function AudioLevelMeter({
  levels = IDLE_AUDIO_LEVELS,
  subscribeLevels,
  active,
}: AudioLevelMeterProps) {
  const barRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const applyLevels = (nextLevels: readonly number[]) => {
      for (let idx = 0; idx < barRefs.current.length; idx += 1) {
        const el = barRefs.current[idx];
        if (!el) continue;
        const level = nextLevels[idx] ?? 0.22;
        el.style.transform = `scaleY(${Math.max(0.25, level).toFixed(2)})`;
      }
    };

    if (!active) {
      applyLevels(IDLE_AUDIO_LEVELS);
      return;
    }

    if (!subscribeLevels) {
      applyLevels(levels);
      return;
    }

    return subscribeLevels(applyLevels);
  }, [active, levels, subscribeLevels]);

  return (
    <div
      aria-label="Microphone audio level"
      className="h-8 flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full glass-tier-3"
    >
      {IDLE_AUDIO_LEVELS.map((idleLevel, idx) => (
        <span
          key={idx}
          ref={(node) => {
            barRefs.current[idx] = node;
          }}
          style={{ transform: `scaleY(${Math.max(0.25, levels[idx] ?? idleLevel).toFixed(2)})` }}
          className={`w-1 h-5 origin-center will-change-transform rounded-full transition-colors duration-100 ${
            active ? 'bg-primary' : 'bg-outline'
          }`}
        />
      ))}
    </div>
  );
});
