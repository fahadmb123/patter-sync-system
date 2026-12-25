import { useState } from 'react';

const CONVERSION_EXAMPLES = [
  {
    title: 'Greeting',
    unicode: 'നമസ്കാരം, എല്ലാവർക്കും സ്വാഗതം.',
    karthika: '\\\\nk¡mchpw, FÃmhÀ¡pw kzmKXw.',
  },
  {
    title: 'Official Letter',
    unicode: 'ഔദ്യോഗിക കത്തുകൾ തയ്യാറാക്കുന്നതിനായി പുതിയ ഫോണ്ട് പരിശോധിക്കുക.',
    karthika: 'HuZy¥nI I¯pIÄ X¿mdm¡p¶Xn\\mbn ]pXnb t^m−v ]cntim[n¡pI.',
  },
  {
    title: 'Press Notice',
    unicode: 'ജില്ലാ കലോത്സവ വേദികളുടെ പട്ടിക ഉച്ചയ്ക്ക് ശേഷം പ്രസിദ്ധീകരിക്കും.',
    karthika: 'PnÃm ItimÂkh thZnIfpsS ]«nI D¨bv¡v tijw {]kn²oIcn¡pw.',
  },
];

export function DesktopKarthikaSection() {
  const [selected, setSelected] = useState(0);
  const [mode, setMode] = useState<'unicode' | 'karthika'>('karthika');
  const [copied, setCopied] = useState(false);

  const item = CONVERSION_EXAMPLES[selected];

  async function handleCopy() {
    const value = mode === 'unicode' ? item.unicode : item.karthika;
    try {
      await navigator.clipboard?.writeText(value);
    } catch {
      // Ignore clipboard failures in restricted browser views
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  }

  return (
    <section
      id="desktop-app"
      aria-labelledby="desktop-heading"
      className="w-full bg-section-iris py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-10 2xl:px-16"
    >
      <div className="w-full max-w-[1440px] 2xl:max-w-[1640px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl 2xl:gap-16 items-center">
        <div className="lg:col-span-6 order-2 lg:order-1">
          <div className="rounded-2xl glass-tier-2 p-5 sm:p-8 lg:p-gutter-xl flex flex-col gap-gutter-lg text-left">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="inline-flex flex-wrap items-center gap-1.5">
                {CONVERSION_EXAMPLES.map((example, index) => (
                  <button
                    key={example.title}
                    type="button"
                    onClick={() => setSelected(index)}
                    className={`px-3 py-1.5 rounded-full font-body text-label-sm transition-colors duration-state-change ${
                      selected === index
                        ? 'bg-surface text-primary shadow-sm'
                        : 'glass-tier-3 text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {example.title}
                  </button>
                ))}
              </div>

              <div
                role="group"
                aria-label="Output format"
                className="inline-flex items-center p-1 rounded-full glass-tier-3 gap-1"
              >
                <button
                  type="button"
                  onClick={() => setMode('unicode')}
                  className={`px-3 py-1 rounded-full font-body text-label-sm transition-colors duration-state-change ${
                    mode === 'unicode'
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Unicode
                </button>
                <button
                  type="button"
                  onClick={() => setMode('karthika')}
                  className={`px-3 py-1 rounded-full font-body text-label-sm transition-colors duration-state-change ${
                    mode === 'karthika'
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  ML-TT Karthika
                </button>
              </div>
            </div>

            <div className="rounded-xl glass-tier-3 p-4 sm:p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-1">
                <span className="font-body text-label-sm text-on-surface-variant">
                  Malayalam Unicode
                </span>
                <p className="font-malayalam text-lg sm:text-malayalam-card leading-[1.75] py-0.5 text-on-surface">
                  {item.unicode}
                </p>
              </div>

              <div className="pt-gutter-sm border-t border-surface/70 flex flex-col gap-1">
                <span className="font-body text-label-sm text-on-surface-variant">
                  Legacy ML-TT Karthika Output (Microsoft Word 2007)
                </span>
                <code className="font-mono text-mono-sm text-primary break-words">
                  {item.karthika}
                </code>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
              <span className="font-body text-label-sm text-on-surface-variant">
                Stored locally on your Windows PC
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full btn-sapphire bg-primary text-on-primary font-body text-label-lg transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  content_copy
                </span>
                <span>
                  {copied
                    ? 'Copied!'
                    : mode === 'unicode'
                      ? 'Copy Unicode'
                      : 'Copy ML-TT Karthika'}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col gap-gutter-lg text-left">
          <span className="inline-flex items-center self-start gap-gutter-sm px-3.5 py-1.5 rounded-full glass-tier-3">
            <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
              laptop_windows
            </span>
            <span className="font-body text-label-sm text-on-surface">
              02 &bull; Windows Companion &amp; Font Bridge
            </span>
          </span>

          <h2
            id="desktop-heading"
            className="font-headline text-3xl sm:text-display-lg-mobile md:text-display-lg 2xl:text-[52px] 2xl:leading-[1.12] text-on-surface tracking-tight text-balance"
          >
            Built for{' '}
            <span className="text-gradient-brand">Unicode &amp; Word 2007 Typists.</span>
          </h2>

          <p className="font-body text-base sm:text-body-lg 2xl:text-xl text-on-surface-variant text-pretty">
            Government offices, DTP studios, and legal typists across Kerala still rely on legacy ML-TT Karthika documents. PatterSync converts spoken Malayalam into both standard Unicode and legacy ML-TT Karthika simultaneously—ready to paste with a single click.
          </p>

          <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-on-surface">
            <li className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[18px] text-emerald" aria-hidden="true">
                check_circle
              </span>
              <span>One-click clipboard copy in Unicode or ML-TT Karthika encoding</span>
            </li>
            <li className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[18px] text-emerald" aria-hidden="true">
                check_circle
              </span>
              <span>Searchable local-first transcript history stored on your device</span>
            </li>
            <li className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[18px] text-emerald" aria-hidden="true">
                check_circle
              </span>
              <span>BYOK speech API key support with zero mandatory cloud subscription</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
