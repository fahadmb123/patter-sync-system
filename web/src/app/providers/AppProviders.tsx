import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useAuthStore } from '../../features/auth';
import { queryClient, registerUnauthorizedHandler } from '../../shared/lib';

registerUnauthorizedHandler(() => useAuthStore.getState().clearAuth());

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
