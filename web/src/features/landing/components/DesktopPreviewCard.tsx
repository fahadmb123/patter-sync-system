import desktopPreviewImage from '../../../assets/desktop-preview.jpg';
import { GlassCard } from '../../../shared/components/ui';

export function DesktopPreviewCard() {
  return (
    <GlassCard
      as="section"
      variant="tier-2"
      aria-label="PatterSync Desktop Preview"
      className="w-full max-w-5xl 2xl:max-w-6xl mt-gutter-sm sm:mt-gutter-md rounded-2xl p-2 sm:p-3 text-left"
    >
      <div className="overflow-hidden rounded-xl border border-surface/85 shadow-[0_20px_54px_rgba(15,23,42,0.12)] bg-surface/60">
        <img
          src={desktopPreviewImage}
          alt="PatterSync Windows Desktop app displaying live Malayalam speech transcription and Word Doc sheet view"
          draggable={false}
          className="w-full h-auto block select-none"
        />
      </div>
    </GlassCard>
  );
}
