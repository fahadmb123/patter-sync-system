// [workspace] Docked bottom relay status bar with auto-copy toggle and Quick Copy CTA

import { memo } from 'react';
import { ActionButton, GlassCard, MaterialIcon, ToggleSwitch } from '../ui';

interface TelemetryBarProps {
  autoCopy: boolean;
  hasText: boolean;
  copied: boolean;
  onToggleAutoCopy: (enabled: boolean) => void;
  onQuickCopy: () => void;
}

/**
 * Slim bottom action dock displaying Android relay link, auto-copy toggle, and primary copy CTA.
 */
export const TelemetryBar = memo(function TelemetryBar({
  autoCopy,
  hasText,
  copied,
  onToggleAutoCopy,
  onQuickCopy,
}: TelemetryBarProps) {
  return (
    <GlassCard
      variant="tier-3"
      className="shrink-0 rounded-xl px-4 sm:px-gutter-md 2xl:px-6 py-2.5 2xl:py-3 flex flex-wrap items-center justify-between gap-3 sm:gap-gutter-md"
    >
      <div className="flex flex-wrap items-center gap-3 sm:gap-gutter-md">
        <span className="inline-flex items-center gap-1.5 font-body text-label-sm 2xl:text-body-md text-on-surface-variant">
          <MaterialIcon name="smartphone" className="text-[16px] text-primary" />
          <span>Android Mic Relay</span>
        </span>
        <span className="hidden sm:inline text-outline" aria-hidden="true">
          |
        </span>
        <ToggleSwitch
          compact
          checked={autoCopy}
          onChange={onToggleAutoCopy}
          label="Auto-copy on finalize"
        />
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <ActionButton
          variant="primary"
          size="sm"
          disabled={!hasText}
          icon={<MaterialIcon name="bolt" className="text-[16px]" />}
          onClick={onQuickCopy}
        >
          {copied ? 'Copied!' : 'Quick Copy Active'}
        </ActionButton>
      </div>
    </GlassCard>
  );
});
