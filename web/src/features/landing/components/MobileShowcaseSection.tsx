import mobilePreviewImage from '../../../assets/mobile-preview.jpg';
import { SplitSection } from '../../../shared/components/layout';
import { GlassCard, SectionHeader } from '../../../shared/components/ui';

const ANDROID_HIGHLIGHTS = [
  {
    title: '6-Digit PIN & QR Link',
    description: 'Pair phone and desktop in seconds with zero account friction.',
  },
  {
    title: 'Live Audio Waveform',
    description: 'Instant mic level feedback and automatic relay on stop.',
  },
];

export function MobileShowcaseSection() {
  return (
    <SplitSection
      id="android-app"
      ariaLabelledBy="android-heading"
      surface="bloom"
      primary={
        <div className="flex flex-col gap-gutter-lg text-left">
          <SectionHeader
            id="android-heading"
            align="left"
            badgeIcon="smartphone"
            badgeLabel="01 • PatterSync Android Mic"
            title="Your Phone Becomes a Wireless Malayalam Mic."
            subtitle="Skip bulky desktop headsets and messy phone-to-PC file transfers. Open PatterSync on Android, tap once to speak Malayalam, and watch every sentence stream directly to your Windows screen."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-xs">
            {ANDROID_HIGHLIGHTS.map((item) => (
              <GlassCard
                key={item.title}
                variant="tier-2"
                className="rounded-xl p-gutter-md flex flex-col gap-1.5"
              >
                <span className="font-headline font-extrabold text-title-md text-on-surface">
                  {item.title}
                </span>
                <span className="font-body font-medium text-body-md text-on-surface-variant">
                  {item.description}
                </span>
              </GlassCard>
            ))}
          </div>
        </div>
      }
      secondary={
        <div className="flex justify-center lg:justify-end">
          <GlassCard
            variant="tier-2"
            className="w-full max-w-[300px] sm:max-w-[320px] xl:max-w-[340px] rounded-[32px] sm:rounded-[36px] p-2 sm:p-2.5 shadow-2xl"
          >
            <div className="overflow-hidden rounded-[26px] sm:rounded-[28px] border border-surface/85 shadow-[0_18px_46px_rgba(15,23,42,0.14)] bg-surface/60">
              <img
                src={mobilePreviewImage}
                alt="PatterSync Android mobile app displaying live Malayalam speech capture and pairing controls"
                draggable={false}
                className="w-full h-auto block select-none"
              />
            </div>
          </GlassCard>
        </div>
      }
    />
  );
}
