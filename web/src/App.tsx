import { QueryClientProvider } from '@tanstack/react-query';
import { registerUnauthorizedHandler } from './lib/apiClient';
import { queryClient } from './lib/queryClient';
import { AppRouter } from './routes';
import { useAuthStore } from './stores';

registerUnauthorizedHandler(() => useAuthStore.getState().clearAuth());

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppRouter />
    </QueryClientProvider>
  );
}

export default App;
