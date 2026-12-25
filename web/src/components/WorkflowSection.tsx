const STEPS = [
  {
    number: '01',
    icon: 'qr_code_2',
    title: 'Pair Phone & PC',
    description:
      'Open PatterSync on Windows and link your Android phone with a 6-digit PIN or QR scan.',
  },
  {
    number: '02',
    icon: 'mic',
    title: 'Speak Malayalam',
    description:
      'Tap the floating glass mic button on Android to capture natural spoken Malayalam in real time.',
  },
  {
    number: '03',
    icon: 'content_paste',
    title: 'Paste Anywhere',
    description:
      'Copy standard Unicode or legacy ML-TT Karthika straight into Word 2007, browsers, or email.',
  },
];

export function WorkflowSection() {
  return (
    <section
      id="workflow"
      aria-labelledby="workflow-heading"
      className="w-full py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-10 2xl:px-16"
    >
      <div className="w-full max-w-[1440px] 2xl:max-w-[1640px] mx-auto flex flex-col gap-gutter-xl">
        <div className="flex flex-col items-center text-center gap-gutter-md max-w-4xl mx-auto">
          <span className="inline-flex items-center gap-gutter-sm px-3.5 py-1.5 rounded-full glass-tier-3">
            <span className="font-body text-label-sm text-on-surface">
              03 &bull; How PatterSync Works
            </span>
          </span>

          <h2
            id="workflow-heading"
            className="font-headline font-black text-3xl sm:text-display-lg-mobile md:text-display-lg 2xl:text-[52px] 2xl:leading-[1.12] text-on-surface tracking-[-0.025em] text-balance"
          >
            Three Steps from Voice to Ready Document.
          </h2>

          <p className="font-body font-semibold text-base sm:text-body-lg 2xl:text-xl text-on-surface-variant text-pretty">
            A calm, zero-clutter pipeline engineered to move your words from Android to Windows without cloud bloat.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md lg:gap-gutter-lg text-left">
          {STEPS.map((step) => (
            <article
              key={step.number}
              className="rounded-2xl glass-tier-2 p-6 sm:p-gutter-xl flex flex-col justify-between gap-gutter-lg"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-full btn-sapphire bg-primary text-on-primary">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {step.icon}
                  </span>
                </span>
                <span className="font-headline font-extrabold text-headline-md text-primary/80 tabular-nums">
                  {step.number}
                </span>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-headline font-extrabold text-headline-md text-on-surface tracking-[-0.015em]">
                  {step.title}
                </h3>
                <p className="font-body font-medium text-body-md text-on-surface-variant">
                  {step.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
