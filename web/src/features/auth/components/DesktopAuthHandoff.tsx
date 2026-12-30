import { useCallback, useEffect, useState } from 'react';
import { ActionButton, MaterialIcon } from '../../../shared/components/ui';
import { useSignOutMutation } from '../hooks';
import { createDesktopHandoffCode } from '../services';
import { useAuthStore } from '../stores';
import { AuthLayout } from './AuthLayout';
import { FormAlert } from './FormAlert';

interface DesktopAuthHandoffProps {
  source?: 'desktop' | 'mobile';
  handoffState?: string;
  codeChallenge?: string;
  redirectUri?: string;
  onBackHome: () => void;
}

const CLIENT_LABELS = {
  desktop: {
    welcomeTitle: 'Connect Desktop',
    welcomeSubtitle:
      'Your browser session is active. Signing into PatterSync Desktop automatically.',
    productName: 'PatterSync Desktop',
    formTitleAuthorizing: 'Authorizing Desktop',
    formTitleAuthorized: 'Desktop Authorized',
  },
  mobile: {
    welcomeTitle: 'Connect Mobile',
    welcomeSubtitle:
      'Your browser session is active. Signing into PatterSync Mobile automatically.',
    productName: 'PatterSync Mobile',
    formTitleAuthorizing: 'Authorizing Mobile',
    formTitleAuthorized: 'Mobile Authorized',
  },
} as const;

let inFlightKey: string | null = null;
let inFlightCodeRequest: Promise<string> | null = null;

function requestDesktopCodeOnce(state?: string, codeChallenge?: string): Promise<string> {
  const key = `${state ?? ''}:${codeChallenge ?? ''}`;
  if (inFlightCodeRequest && inFlightKey === key) return inFlightCodeRequest;

  inFlightKey = key;
  inFlightCodeRequest = createDesktopHandoffCode({ state, codeChallenge }).finally(() => {
    inFlightCodeRequest = null;
    inFlightKey = null;
  });

  return inFlightCodeRequest;
}

const CANONICAL_DEEP_LINK_BASE = 'pattersync://auth/callback';

function buildDeepLinkUrl(
  code: string,
  state?: string,
  redirectUri?: string,
): string {
  const baseUrl =
    redirectUri && redirectUri.toLowerCase().startsWith('pattersync://')
      ? redirectUri
      : CANONICAL_DEEP_LINK_BASE;
  const parsed = new URL(baseUrl);
  parsed.searchParams.set('code', code);
  if (state) {
    parsed.searchParams.set('state', state);
  }
  return parsed.toString();
}

function buildOpenAppUrl(
  code: string,
  source: 'desktop' | 'mobile',
  state?: string,
  redirectUri?: string,
): string {
  const deepLink = buildDeepLinkUrl(code, state, redirectUri);
  if (
    source === 'mobile' &&
    typeof navigator !== 'undefined' &&
    /Android/i.test(navigator.userAgent)
  ) {
    const parsed = new URL(deepLink);
    const trimmedPath = parsed.pathname.replace(/^\/+/, '');
    const target = trimmedPath ? `${parsed.hostname}/${trimmedPath}` : parsed.hostname;
    return `intent://${target}${parsed.search}#Intent;scheme=pattersync;package=com.pattersync.app;end`;
  }
  return deepLink;
}

export function DesktopAuthHandoff({
  source = 'desktop',
  handoffState,
  codeChallenge,
  redirectUri,
  onBackHome,
}: DesktopAuthHandoffProps) {
  const email = useAuthStore((s) => s.user?.email ?? '');
  const signOutMutation = useSignOutMutation();
  const [deepLinkUrl, setDeepLinkUrl] = useState<string | null>(null);
  const [openAppUrl, setOpenAppUrl] = useState<string | null>(null);
  const [isAuthorizing, setIsAuthorizing] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const labels = CLIENT_LABELS[source];

  const issueAndLaunch = useCallback(
    async (forceFresh = false) => {
      setIsAuthorizing(true);
      setErrorMessage(null);

      try {
        const code = forceFresh
          ? await createDesktopHandoffCode({ state: handoffState, codeChallenge })
          : await requestDesktopCodeOnce(handoffState, codeChallenge);
        const targetUrl = buildDeepLinkUrl(code, handoffState, redirectUri);
        const launchHref = buildOpenAppUrl(code, source, handoffState, redirectUri);
        setDeepLinkUrl(targetUrl);
        setOpenAppUrl(launchHref);
        window.location.assign(source === 'mobile' ? launchHref : targetUrl);
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : `Unable to authorize ${labels.productName}.`,
        );
      } finally {
        setIsAuthorizing(false);
      }
    },
    [codeChallenge, handoffState, labels.productName, redirectUri, source],
  );

  useEffect(() => {
    void issueAndLaunch(false);
  }, [issueAndLaunch]);

  return (
    <AuthLayout
      viewKey="desktop-handoff"
      welcomeTitle={labels.welcomeTitle}
      welcomeSubtitle={labels.welcomeSubtitle}
      formTitle={isAuthorizing ? labels.formTitleAuthorizing : labels.formTitleAuthorized}
      formSubtitle={
        errorMessage
          ? `Authorize ${labels.productName} to complete sign-in`
          : `You can return to ${labels.productName} or open it below`
      }
      onBackHome={onBackHome}
    >
      <div className="flex flex-col gap-4">
        <div className="auth-pill-input rounded-full px-4 py-2.5 flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-container text-on-emerald-container shrink-0">
            <MaterialIcon name="verified_user" className="text-[18px]" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-body font-bold text-label-sm text-on-surface truncate">
              {email}
            </p>
            <p className="font-body font-medium text-label-sm text-on-surface-variant">
              Signed in via browser session
            </p>
          </div>
        </div>

        {errorMessage && <FormAlert variant="error" message={errorMessage} />}

        <div className="flex justify-center pt-1">
          {openAppUrl ?? deepLinkUrl ? (
            <ActionButton
              href={openAppUrl ?? deepLinkUrl ?? undefined}
              variant="glow"
              size="md"
              className="px-10 py-2.5 uppercase whitespace-nowrap"
              icon={<MaterialIcon name="open_in_new" className="text-[16px]" />}
            >
              {`Open ${labels.productName}`}
            </ActionButton>
          ) : (
            <ActionButton
              variant="glow"
              size="md"
              disabled={isAuthorizing}
              className="px-10 py-2.5 uppercase whitespace-nowrap"
              onClick={() => void issueAndLaunch(true)}
            >
              {isAuthorizing ? 'Authorizing...' : 'Try Again'}
            </ActionButton>
          )}
        </div>

        <div className="flex items-center justify-center gap-3 font-body text-label-sm pt-1">
          <button
            type="button"
            disabled={signOutMutation.isPending}
            onClick={() => signOutMutation.mutate()}
            className="font-bold text-on-surface-variant hover:text-primary disabled:opacity-50 transition-colors duration-state-change"
          >
            Use another account
          </button>
          <span className="text-on-surface-variant/60" aria-hidden="true">
            &bull;
          </span>
          <button
            type="button"
            onClick={() => void issueAndLaunch(true)}
            disabled={isAuthorizing}
            className="font-bold text-on-surface hover:text-primary disabled:opacity-50 transition-colors duration-state-change"
          >
            Retry handoff
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}
