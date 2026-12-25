import { useState, type FormEvent } from 'react';

interface AuthPageProps {
  onContinue: () => void;
}

export function AuthPage({ onContinue }: AuthPageProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onContinue();
  }

  return (
    <main className="relative z-10 min-h-screen w-full flex items-center justify-center pt-12 pb-gutter-xl px-gutter-xl">
      <section className="w-full max-w-[940px] rounded-2xl glass-tier-2 grid grid-cols-1 md:grid-cols-2 overflow-hidden">
        <div className="relative p-card-pad flex flex-col justify-between min-h-[500px] bg-surface/[0.22] border-b md:border-b-0 md:border-r border-surface/75 overflow-hidden">
          <div className="relative z-10 inline-flex items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full btn-sapphire bg-primary text-on-primary">
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2 12h3l2.5-6 4 12 3.5-8 2.5 2H22" />
              </svg>
            </span>
            <span className="font-headline text-title-md text-on-surface tracking-tight">
              PatterSync
            </span>
          </div>

          <div className="relative z-10 my-auto py-gutter-xl">
            <h1 className="font-headline text-display-lg text-on-surface text-balance">
              Voice to Script.
            </h1>
          </div>

          <div aria-hidden="true" className="relative z-10 w-full pt-gutter-md">
            <svg className="w-full h-24 text-primary" viewBox="0 0 360 96" fill="none">
              <path
                d="M0 64C48 24 96 88 144 48C192 8 240 80 288 44C320 20 344 42 360 52V96H0V64Z"
                fill="currentColor"
                fillOpacity="0.12"
              />
              <path
                d="M0 54C56 16 112 80 168 42C224 4 280 72 360 34"
                stroke="currentColor"
                strokeOpacity="0.45"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M0 72C64 38 120 88 184 56C248 24 300 76 360 56"
                stroke="currentColor"
                strokeOpacity="0.22"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        <div className="p-card-pad flex flex-col justify-center gap-gutter-xl">
          <div className="flex justify-center">
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="inline-flex items-center p-1 rounded-full glass-tier-3 gap-gutter-xs w-full"
            >
              <button
                role="tab"
                type="button"
                aria-selected={mode === 'signin'}
                tabIndex={mode === 'signin' ? 0 : -1}
                onClick={() => setMode('signin')}
                className={
                  mode === 'signin'
                    ? 'flex-1 px-gutter-md py-2 rounded-full bg-surface/[0.85] text-on-surface shadow-sm transition-colors duration-state-change'
                    : 'flex-1 px-gutter-md py-2 rounded-full text-on-surface-variant hover:text-on-surface transition-colors duration-state-change'
                }
              >
                <span className="font-body text-label-lg">Sign In</span>
              </button>
              <button
                role="tab"
                type="button"
                aria-selected={mode === 'signup'}
                tabIndex={mode === 'signup' ? 0 : -1}
                onClick={() => setMode('signup')}
                className={
                  mode === 'signup'
                    ? 'flex-1 px-gutter-md py-2 rounded-full bg-surface/[0.85] text-on-surface shadow-sm transition-colors duration-state-change'
                    : 'flex-1 px-gutter-md py-2 rounded-full text-on-surface-variant hover:text-on-surface transition-colors duration-state-change'
                }
              >
                <span className="font-body text-label-lg">Create Account</span>
              </button>
            </div>
          </div>

          <form className="flex flex-col gap-gutter-lg" onSubmit={handleSubmit}>
            <label className="flex flex-col gap-gutter-sm w-full">
              <span className="font-body text-label-lg text-on-surface">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full px-gutter-lg py-3 rounded-full glass-tier-3 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-state-change"
              />
            </label>

            <label className="flex flex-col gap-gutter-sm w-full">
              <span className="font-body text-label-lg text-on-surface">Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                className="w-full px-gutter-lg py-3 rounded-full glass-tier-3 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-state-change"
              />
            </label>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center px-gutter-lg py-3.5 rounded-full btn-sapphire bg-primary text-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change mt-gutter-xs"
            >
              <span className="font-body text-label-lg">Continue</span>
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
