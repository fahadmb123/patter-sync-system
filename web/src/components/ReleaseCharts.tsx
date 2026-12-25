import { motion } from 'framer-motion';

export type ReleaseVersion = '1.0.0' | '0.9.5-rc' | '0.9.0-beta';

interface VersionMetric {
  id: ReleaseVersion;
  shortLabel: string;
  channel: string;
  latencyMs: number;
  accuracyPct: number;
  windowsCoverage: number;
  androidCoverage: number;
}

const VERSION_METRICS: VersionMetric[] = [
  {
    id: '0.9.0-beta',
    shortLabel: 'v0.9.0',
    channel: 'Beta',
    latencyMs: 240,
    accuracyPct: 91.0,
    windowsCoverage: 72,
    androidCoverage: 68,
  },
  {
    id: '0.9.5-rc',
    shortLabel: 'v0.9.5',
    channel: 'RC',
    latencyMs: 165,
    accuracyPct: 95.5,
    windowsCoverage: 88,
    androidCoverage: 85,
  },
  {
    id: '1.0.0',
    shortLabel: 'v1.0.0',
    channel: 'Latest',
    latencyMs: 95,
    accuracyPct: 98.8,
    windowsCoverage: 100,
    androidCoverage: 100,
  },
];

interface ReleaseChartsProps {
  selectedVersion: ReleaseVersion;
  onSelectVersion: (version: ReleaseVersion) => void;
}

export function ReleaseCharts({
  selectedVersion,
  onSelectVersion,
}: ReleaseChartsProps) {
  const maxLatency = 260;
  const minAcc = 86;
  const maxAcc = 100;

  // Map accuracy points cleanly onto an SVG viewBox (0..260 x 0..108)
  const accPoints = VERSION_METRICS.map((item, idx) => {
    const x = 36 + idx * 94;
    const norm = (item.accuracyPct - minAcc) / (maxAcc - minAcc);
    const y = 88 - norm * 66;
    return { ...item, x, y };
  });

  const linePath = `M ${accPoints[0].x} ${accPoints[0].y} C ${accPoints[0].x + 42} ${accPoints[0].y}, ${accPoints[1].x - 42} ${accPoints[1].y}, ${accPoints[1].x} ${accPoints[1].y} C ${accPoints[1].x + 42} ${accPoints[1].y}, ${accPoints[2].x - 42} ${accPoints[2].y}, ${accPoints[2].x} ${accPoints[2].y}`;
  const areaPath = `${linePath} L ${accPoints[2].x} 96 L ${accPoints[0].x} 96 Z`;

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-gutter-md lg:gap-gutter-lg text-left">
      {/* Chart 1: Relay Latency (Lower is Better) */}
      <article className="rounded-2xl glass-tier-2 p-5 sm:p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <div className="flex items-start justify-between gap-gutter-sm">
          <div>
            <h3 className="font-headline text-title-md text-on-surface">
              Relay Latency
            </h3>
            <p className="font-body text-label-sm text-on-surface-variant">
              Phone-to-Windows audio roundtrip
            </p>
          </div>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-container text-on-emerald-container font-mono text-mono-sm">
            95 ms
          </span>
        </div>

        <div className="h-36 pt-3 flex items-end justify-around gap-3 border-b border-outline/40 pb-2">
          {VERSION_METRICS.map((item) => {
            const active = selectedVersion === item.id;
            const heightPct = Math.round((item.latencyMs / maxLatency) * 100);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectVersion(item.id)}
                className="flex-1 h-full flex flex-col items-center justify-end gap-1.5 group focus:outline-none"
              >
                <span
                  className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                    active ? 'text-primary font-semibold' : 'text-on-surface-variant'
                  }`}
                >
                  {item.latencyMs}ms
                </span>
                <div className="w-full flex-1 flex items-end justify-center">
                  <motion.div
                    initial={{ height: 0 }}
                    whileInView={{ height: `${heightPct}%` }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.55, ease: [0.2, 0, 0, 1] }}
                    className={`w-full max-w-[44px] rounded-t-xl transition-all duration-150 ${
                      active
                        ? 'btn-sapphire bg-primary'
                        : 'bg-bloom-blue/65 group-hover:bg-primary/65'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-around">
          {VERSION_METRICS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectVersion(item.id)}
              className={`font-mono text-label-sm transition-colors ${
                selectedVersion === item.id
                  ? 'text-primary font-semibold'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {item.shortLabel}
            </button>
          ))}
        </div>
      </article>

      {/* Chart 2: Malayalam & Karthika Accuracy Curve */}
      <article className="rounded-2xl glass-tier-2 p-5 sm:p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <div className="flex items-start justify-between gap-gutter-sm">
          <div>
            <h3 className="font-headline text-title-md text-on-surface">
              Script Accuracy
            </h3>
            <p className="font-body text-label-sm text-on-surface-variant">
              Malayalam Unicode &amp; ML-TT Karthika
            </p>
          </div>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-mono text-mono-sm">
            98.8%
          </span>
        </div>

        <div className="h-36 flex items-center">
          <svg
            viewBox="0 0 260 108"
            className="w-full h-full overflow-visible"
            role="img"
            aria-label="Malayalam script accuracy chart across v0.9.0, v0.9.5, and v1.0.0"
          >
            <defs>
              <linearGradient id="accAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.30" />
                <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.02" />
              </linearGradient>
              <linearGradient id="accLineGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="55%" stopColor="#4F46E5" />
                <stop offset="100%" stopColor="#1D4ED8" />
              </linearGradient>
            </defs>

            <line x1="12" y1="24" x2="248" y2="24" stroke="rgba(148,163,184,0.28)" strokeDasharray="3 4" />
            <line x1="12" y1="58" x2="248" y2="58" stroke="rgba(148,163,184,0.28)" strokeDasharray="3 4" />
            <line x1="12" y1="92" x2="248" y2="92" stroke="rgba(148,163,184,0.35)" />

            <motion.path
              d={areaPath}
              fill="url(#accAreaGrad)"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6 }}
            />

            <motion.path
              d={linePath}
              fill="none"
              stroke="url(#accLineGrad)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={420}
              initial={{ strokeDashoffset: 420 }}
              whileInView={{ strokeDashoffset: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.75, ease: [0.2, 0, 0, 1] }}
            />

            {accPoints.map((pt) => {
              const active = selectedVersion === pt.id;
              return (
                <g
                  key={pt.id}
                  className="cursor-pointer"
                  onClick={() => onSelectVersion(pt.id)}
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={active ? 7 : 5}
                    fill={active ? '#1D4ED8' : '#FFFFFF'}
                    stroke="#1D4ED8"
                    strokeWidth="2.5"
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 11}
                    textAnchor="middle"
                    className="fill-on-surface text-[11px] font-mono"
                  >
                    {pt.accuracyPct}%
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="flex items-center justify-around">
          {VERSION_METRICS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectVersion(item.id)}
              className={`font-mono text-label-sm transition-colors ${
                selectedVersion === item.id
                  ? 'text-primary font-semibold'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {item.shortLabel}
            </button>
          ))}
        </div>
      </article>

      {/* Chart 3: Windows & Android Release Readiness */}
      <article className="rounded-2xl glass-tier-2 p-5 sm:p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <div className="flex items-start justify-between gap-gutter-sm">
          <div>
            <h3 className="font-headline text-title-md text-on-surface">
              Platform Parity
            </h3>
            <p className="font-body text-label-sm text-on-surface-variant">
              Windows &amp; Android build coverage
            </p>
          </div>
          <div className="inline-flex items-center gap-2 font-body text-label-sm text-on-surface-variant">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-primary" />
              Win
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald" />
              APK
            </span>
          </div>
        </div>

        <div className="h-36 pt-3 flex items-end justify-around gap-3 border-b border-outline/40 pb-2">
          {VERSION_METRICS.map((item) => {
            const active = selectedVersion === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectVersion(item.id)}
                className="flex-1 h-full flex flex-col items-center justify-end gap-1.5 group focus:outline-none"
              >
                <span
                  className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                    active ? 'text-primary font-semibold' : 'text-on-surface-variant'
                  }`}
                >
                  {item.windowsCoverage}%
                </span>
                <div className="w-full flex-1 flex items-end justify-center gap-1.5">
                  <motion.div
                    initial={{ height: 0 }}
                    whileInView={{ height: `${item.windowsCoverage}%` }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.55, ease: [0.2, 0, 0, 1] }}
                    className={`w-4 sm:w-5 rounded-t-lg transition-colors ${
                      active ? 'bg-primary' : 'bg-bloom-blue group-hover:bg-primary/70'
                    }`}
                  />
                  <motion.div
                    initial={{ height: 0 }}
                    whileInView={{ height: `${item.androidCoverage}%` }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.65, ease: [0.2, 0, 0, 1] }}
                    className={`w-4 sm:w-5 rounded-t-lg transition-colors ${
                      active ? 'bg-emerald' : 'bg-bloom-cyan group-hover:bg-emerald/75'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-around">
          {VERSION_METRICS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectVersion(item.id)}
              className={`font-mono text-label-sm transition-colors ${
                selectedVersion === item.id
                  ? 'text-primary font-semibold'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {item.shortLabel}
            </button>
          ))}
        </div>
      </article>
    </div>
  );
}
