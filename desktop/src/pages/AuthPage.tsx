// [pages] Desktop sign-in & local-first entry screen reusing TextInput, SegmentedControl, BrandLogo

import { m } from 'framer-motion';
import { useState, type FormEvent } from 'react';
import {
  ActionButton,
  BrandLogo,
  GlassCard,
  SegmentedControl,
  TextInput,
} from '../components/ui';
import { AUTH_MODE_OPTIONS, type AuthMode } from '../data/desktopConfig';

interface AuthPageProps {
  onContinue: () => void;
}

/**
 * Clean desktop entry card allowing credential sign-in or instant local-first workspace access.
 */
export function AuthPage({ onContinue }: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onContinue();
  }

  return (
    <main className="relative z-10 min-h-screen w-full flex items-center justify-center pt-20 2xl:pt-[88px] pb-gutter-xl px-4 sm:px-gutter-lg 2xl:px-12">
      <m.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="w-full max-w-[920px] xl:max-w-[980px] 2xl:max-w-[1140px] 3xl:max-w-[1260px]"
      >
        <GlassCard
          as="section"
          variant="tier-2"
          className="w-full rounded-2xl 2xl:rounded-[34px] grid grid-cols-1 md:grid-cols-2 overflow-hidden"
        >
          <div className="relative p-gutter-xl sm:p-card-pad 2xl:p-12 flex flex-col justify-between min-h-[260px] md:min-h-[460px] 2xl:min-h-[540px] 3xl:min-h-[600px] bg-surface/[0.22] border-b md:border-b-0 md:border-r border-surface/75 overflow-hidden">
            <BrandLogo />

            <div className="relative z-10 my-auto py-gutter-lg">
              <h1 className="font-headline font-bold text-3xl sm:text-display-lg 2xl:text-[52px] 2xl:leading-[58px] text-on-surface text-balance">
                Voice to Script.
              </h1>
            </div>

            <div aria-hidden="true" className="relative z-10 w-full pt-gutter-sm">
              <svg className="w-full h-20 text-primary" viewBox="0 0 360 96" fill="none">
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
              </svg>
            </div>
          </div>

          <div className="p-gutter-xl sm:p-card-pad 2xl:p-12 flex flex-col justify-center gap-gutter-lg">
            <SegmentedControl
              fullWidth
              options={AUTH_MODE_OPTIONS}
              value={mode}
              onChange={setMode}
              ariaLabel="Authentication mode"
            />

            <form className="flex flex-col gap-gutter-md" onSubmit={handleSubmit}>
              <TextInput
                label="Email"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="you@example.com"
                autoComplete="email"
              />

              <TextInput
                label="Password"
                type="password"
                value={password}
                onChange={setPassword}
                placeholder="••••••••"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              />

              <ActionButton type="submit" variant="primary" size="lg" className="w-full mt-1">
                {mode === 'signin' ? 'Sign In' : 'Create Account'}
              </ActionButton>

              <ActionButton
                variant="glass"
                size="md"
                className="w-full"
                onClick={onContinue}
              >
                Continue in Local-Only Mode
              </ActionButton>
            </form>
          </div>
        </GlassCard>
      </m.div>
    </main>
  );
}
