import { useState } from 'react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { Sidebar, type AppRoute } from './components/Sidebar';
import { WindowTitleBar } from './components/WindowTitleBar';
import { AuthPage } from './pages/AuthPage';
import { HistoryPage } from './pages/HistoryPage';
import { LiveWorkspace } from './pages/LiveWorkspace';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  const [authenticated, setAuthenticated] = useState(true);
  const [activeRoute, setActiveRoute] = useState<AppRoute>('live');

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      <AmbientBackdrop />
      <WindowTitleBar />

      {!authenticated ? (
        <AuthPage onContinue={() => setAuthenticated(true)} />
      ) : (
        <div className="relative min-h-screen w-full pt-11 px-gutter-md pb-gutter-md flex gap-gutter-md">
          <Sidebar
            activeRoute={activeRoute}
            onNavigate={setActiveRoute}
          />

          {activeRoute === 'live' && <LiveWorkspace />}
          {activeRoute === 'history' && <HistoryPage />}
          {activeRoute === 'settings' && (
            <SettingsPage
              onLogOut={() => {
                setAuthenticated(false);
                setActiveRoute('live');
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default App;
