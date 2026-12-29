import { useEffect, type ReactNode } from 'react';
import logoMark from '../../assets/logo-mark.png';
import { AmbientBackdrop } from '../../shared/components/layout';
import type { AppRoute, RouteDefinition } from './routeConfig';
import type { NavigateOptions } from './useAppRoute';

export interface RecoveryGuardState {
  hasEmail: boolean;
  isOtpVerified: boolean;
}

export type GuardDecision =
  | { status: 'allow' }
  | { status: 'loading' }
  | { status: 'redirect'; to: AppRoute };

export function resolveRouteGuardDecision(
  definition: RouteDefinition,
  isAuthenticated: boolean,
  isSessionLoading: boolean,
  recoveryState: RecoveryGuardState,
  isDesktopHandoff = false,
): GuardDecision {
  if (
    isSessionLoading &&
    (definition.access === 'protected' || (definition.access === 'guest-only' && isDesktopHandoff))
  ) {
    return { status: 'loading' };
  }

  if (definition.access === 'protected' && !isAuthenticated) {
    return { status: 'redirect', to: definition.redirectUnauthenticatedTo ?? '/login' };
  }

  if (definition.access === 'guest-only' && isAuthenticated) {
    if (isDesktopHandoff) {
      return definition.path === '/login'
        ? { status: 'allow' }
        : { status: 'redirect', to: '/login' };
    }
    return { status: 'redirect', to: definition.redirectAuthenticatedTo ?? '/' };
  }

  if (definition.recoveryPrerequisite === 'email' && !recoveryState.hasEmail) {
    return { status: 'redirect', to: '/forgot-password' };
  }

  if (definition.recoveryPrerequisite === 'otp') {
    if (!recoveryState.hasEmail) return { status: 'redirect', to: '/forgot-password' };
    if (!recoveryState.isOtpVerified) return { status: 'redirect', to: '/verify-email' };
  }

  return { status: 'allow' };
}

function SessionGuardScreen() {
  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-clip flex items-center justify-center">
      <AmbientBackdrop />
      <div className="relative z-10 glass-tier-2 rounded-2xl px-7 py-5 flex items-center gap-3">
        <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/95 border border-outline-variant/80 shadow-sm">
          <img src={logoMark} alt="PatterSync" className="w-6 h-6 object-contain" />
        </span>
        <span className="w-4 h-4 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
      </div>
    </div>
  );
}

interface RedirectGateProps {
  to: AppRoute;
  onRedirect: (to: AppRoute, options?: NavigateOptions) => void;
}

function RedirectGate({ to, onRedirect }: RedirectGateProps) {
  useEffect(() => {
    onRedirect(to, { replace: true });
  }, [onRedirect, to]);

  return null;
}

interface RouteGuardProps {
  definition: RouteDefinition;
  isAuthenticated: boolean;
  isSessionLoading: boolean;
  isDesktopHandoff?: boolean;
  recoveryState: RecoveryGuardState;
  onRedirect: (to: AppRoute, options?: NavigateOptions) => void;
  children: ReactNode;
}

export function RouteGuard({
  definition,
  isAuthenticated,
  isSessionLoading,
  isDesktopHandoff = false,
  recoveryState,
  onRedirect,
  children,
}: RouteGuardProps) {
  const decision = resolveRouteGuardDecision(
    definition,
    isAuthenticated,
    isSessionLoading,
    recoveryState,
    isDesktopHandoff,
  );

  if (decision.status === 'loading') return <SessionGuardScreen />;
  if (decision.status === 'redirect') return <RedirectGate to={decision.to} onRedirect={onRedirect} />;

  return <>{children}</>;
}

interface PolicyWrapperProps {
  isAuthenticated: boolean;
  isSessionLoading: boolean;
  redirectTo?: AppRoute;
  onRedirect: (to: AppRoute, options?: NavigateOptions) => void;
  children: ReactNode;
}

export function ProtectedRoute({
  isAuthenticated,
  isSessionLoading,
  redirectTo = '/login',
  onRedirect,
  children,
}: PolicyWrapperProps) {
  return (
    <RouteGuard
      definition={{
        path: '/',
        access: 'protected',
        authView: null,
        redirectUnauthenticatedTo: redirectTo,
      }}
      isAuthenticated={isAuthenticated}
      isSessionLoading={isSessionLoading}
      recoveryState={{ hasEmail: false, isOtpVerified: false }}
      onRedirect={onRedirect}
    >
      {children}
    </RouteGuard>
  );
}

export function GuestRoute({
  isAuthenticated,
  isSessionLoading,
  redirectTo = '/',
  onRedirect,
  children,
}: PolicyWrapperProps) {
  return (
    <RouteGuard
      definition={{
        path: '/login',
        access: 'guest-only',
        authView: 'signin',
        redirectAuthenticatedTo: redirectTo,
      }}
      isAuthenticated={isAuthenticated}
      isSessionLoading={isSessionLoading}
      recoveryState={{ hasEmail: false, isOtpVerified: false }}
      onRedirect={onRedirect}
    >
      {children}
    </RouteGuard>
  );
}
