import { useEffect, useState } from 'react';

const MOCK_PHRASES = [
  'നമസ്കാരം, എല്ലാവർക്കും സ്വാഗതം.',
  'ഇന്നത്തെ മീറ്റിംഗ് അഞ്ച് മിനിറ്റിനുള്ളിൽ ആരംഭിക്കും.',
  'ഔദ്യോഗിക കത്ത് വേഡ് ഡോക്യുമെന്റിലേക്ക് പേസ്റ്റ് ചെയ്യാം.',
];

export function MobileShowcaseSection() {
  const [recording, setRecording] = useState(true);
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % MOCK_PHRASES.length);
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
          <span className="inline-flex items-center self-start gap-gutter-sm px-3.5 py-1.5 rounded-full glass-tier-3">
            <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
              smartphone
            </span>
            <span className="font-body text-label-sm text-on-surface">
              01 &bull; PatterSync Android Mic
            </span>
          </span>

          <h2
            id="android-heading"
            className="font-headline font-black text-3xl sm:text-display-lg-mobile md:text-display-lg 2xl:text-[52px] 2xl:leading-[1.12] text-on-surface tracking-[-0.025em] text-balance"
          >
            Your Phone Becomes a Wireless Malayalam Mic.
          </h2>

          <p className="font-body font-semibold text-base sm:text-body-lg 2xl:text-xl text-on-surface-variant max-w-2xl text-pretty">
            Skip bulky desktop headsets and messy phone-to-PC file transfers. Open PatterSync on Android, tap once to speak Malayalam, and watch every sentence stream directly to your Windows screen.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-xs">
            <div className="rounded-xl glass-tier-2 p-gutter-md flex flex-col gap-1.5">
              <span className="font-headline font-extrabold text-title-md text-on-surface">
                6-Digit PIN &amp; QR Link
              </span>
              <span className="font-body font-medium text-body-md text-on-surface-variant">
                Pair phone and desktop in seconds with zero account friction.
              </span>
            </div>

            <div className="rounded-xl glass-tier-2 p-gutter-md flex flex-col gap-1.5">
              <span className="font-headline font-extrabold text-title-md text-on-surface">
                Live Audio Waveform
              </span>
              <span className="font-body font-medium text-body-md text-on-surface-variant">
                Instant mic level feedback and automatic relay on stop.
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div className="w-full max-w-[340px] xl:max-w-[380px] rounded-[32px] sm:rounded-[36px] glass-tier-2 p-5 sm:p-gutter-lg flex flex-col gap-gutter-lg shadow-2xl">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-headline text-label-lg text-on-surface">
                PatterSync Mobile
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-tier-3">
                <span className="w-2 h-2 rounded-full bg-emerald emerald-glow" aria-hidden="true" />
                <span className="font-body text-label-sm text-on-surface">
                  Windows Linked
                </span>
              </span>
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
                  <span className="material-symbols-outlined text-[36px]" aria-hidden="true">
                    {recording ? 'graphic_eq' : 'mic'}
                  </span>
                </button>
              </div>

              <span className="font-headline text-title-md text-on-surface">
                {recording ? 'Streaming Malayalam...' : 'Tap to Simulate Mic'}
              </span>
            </div>

            <div className="rounded-xl glass-tier-3 p-gutter-md flex flex-col gap-gutter-xs">
              <p className="font-malayalam text-malayalam-card leading-[1.75] py-0.5 text-on-surface">
                {MOCK_PHRASES[phraseIndex]}
              </p>
              <span className="font-body text-label-sm text-on-emerald-container">
                Sent to Windows Desktop
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
