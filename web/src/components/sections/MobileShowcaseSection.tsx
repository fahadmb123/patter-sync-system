import { useEffect, useState } from 'react';
import { MOBILE_STREAM_PHRASES } from '../../data/samples';
import { GlassCard } from '../ui/GlassCard';
import { MaterialIcon } from '../ui/Icons';
import { SectionHeader } from '../ui/SectionHeader';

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

/**
 * Showcases the PatterSync Android mic client with an interactive mobile preview.
 */
export function MobileShowcaseSection() {
  const [recording, setRecording] = useState(true);
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % MOBILE_STREAM_PHRASES.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [recording]);

  return (
    <section
      id="android-app"
      aria-labelledby="android-heading"
      className="w-full bg-section-bloom py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-10 2xl:px-16 border-y border-surface/60"
    >
      <div className="w-full max-w-[1440px] 2xl:max-w-[1640px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl 2xl:gap-16 items-center">
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg text-left">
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

        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <GlassCard
            variant="tier-2"
            className="w-full max-w-[340px] xl:max-w-[380px] rounded-[32px] sm:rounded-[36px] p-5 sm:p-gutter-lg flex flex-col gap-gutter-lg shadow-2xl"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-headline font-extrabold text-label-lg text-on-surface">
                PatterSync Mobile
              </span>
              <GlassCard variant="tier-3" className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-emerald emerald-glow" aria-hidden="true" />
                <span className="font-body font-bold text-label-sm text-on-surface">
                  Windows Linked
                </span>
              </GlassCard>
            </div>

            <div className="py-gutter-md flex flex-col items-center gap-gutter-md">
              <div className="relative flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className={`absolute w-40 h-40 rounded-full border border-surface/70 bg-surface/20 ${
                    recording ? 'animate-pulse' : ''
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setRecording((prev) => !prev)}
                  aria-pressed={recording}
                  className={`relative z-10 w-24 h-24 rounded-full inline-flex items-center justify-center text-on-primary transition-transform duration-state-change active:scale-95 ${
                    recording
                      ? 'bg-gradient-to-br from-blue-600 to-indigo-700 shadow-[0_0_0_10px_rgba(37,99,235,0.14),0_14px_30px_rgba(37,99,235,0.34)]'
                      : 'btn-sapphire'
                  }`}
                >
                  <MaterialIcon
                    name={recording ? 'graphic_eq' : 'mic'}
                    className="text-[36px]"
                  />
                </button>
              </div>

              <span className="font-headline font-extrabold text-title-md text-on-surface">
                {recording ? 'Streaming Malayalam...' : 'Tap to Simulate Mic'}
              </span>
            </div>

            <GlassCard variant="tier-3" className="rounded-xl p-gutter-md flex flex-col gap-gutter-xs">
              <p className="font-malayalam text-malayalam-card leading-[1.75] py-0.5 text-on-surface">
                {MOBILE_STREAM_PHRASES[phraseIndex]}
              </p>
              <span className="font-body font-bold text-label-sm text-on-emerald-container">
                Sent to Windows Desktop
              </span>
            </GlassCard>
          </GlassCard>
        </div>
      </div>
    </section>
  );
}
