import { m } from 'framer-motion';
import logoMark from '../../assets/logo-mark.png';
import logoText from '../../assets/logo-text.png';
import { GlassCard } from '../ui';

export function AuthSplash() {
  return (
    <main
      role="status"
      aria-live="polite"
      aria-label="Restoring PatterSync session"
      className="relative z-10 flex-1 flex flex-col items-center justify-center p-4"
    >
      <GlassCard
        variant="tier-1"
        className="rounded-xl p-8 sm:p-10 w-full max-w-[360px] flex flex-col items-center gap-5 border border-surface/95 text-center"
      >
        <div className="relative flex flex-col items-center gap-3.5">
          <m.div
            aria-hidden="true"
            animate={{ scale: [0.92, 1.08, 0.92], opacity: [0.35, 0.65, 0.35] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-2 w-20 h-20 rounded-full bg-bloom-blue/45 blur-xl will-change-transform"
          />

          <m.img
            src={logoMark}
            alt=""
            aria-hidden="true"
            draggable={false}
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: [1, 1.04, 1], y: [0, -3, 0] }}
            transition={{
              opacity: { duration: 0.25 },
              scale: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
              y: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="relative h-14 w-14 object-contain select-none will-change-transform"
          />

          <m.img
            src={logoText}
            alt="PatterSync"
            draggable={false}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.08 }}
            className="h-7 w-auto object-contain select-none"
          />
        </div>

        <div className="w-full flex flex-col items-center gap-2.5 pt-1">
          <div className="relative w-44 h-1.5 rounded-full bg-primary/15 overflow-hidden">
            <m.div
              aria-hidden="true"
              initial={{ x: '-100%' }}
              animate={{ x: '220%' }}
              transition={{ duration: 1.35, repeat: Infinity, ease: 'easeInOut' }}
              className="w-1/2 h-full rounded-full btn-sapphire will-change-transform"
            />
          </div>
          <span className="font-body font-medium text-label-sm text-on-surface-variant">
            Restoring session…
          </span>
        </div>
      </GlassCard>
    </main>
  );
}
