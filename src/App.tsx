import React, { useState } from 'react';
import { AppProvider, useApp } from './state/AppContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { QuickPeekDrawer } from './components/QuickPeekDrawer';
import { CompareTray } from './components/CompareTray';
import { isGateRequired, PassphraseGate } from './components/PassphraseGate';
import { OverviewView } from './views/OverviewView';
import { LibraryView } from './views/LibraryView';
import { PaperDetailView } from './views/PaperDetailView';
import { CompareView } from './views/CompareView';

const AppShell: React.FC = () => {
  const { route, statusNotice } = useApp();
  const isOverview = route.page === 'overview';
  const galaxyMode = route.params.get('mode') === 'teams' ? 'teams' : 'fields';

  return (
    <div className="app-shell">
      <a
        href="#main-content"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          const mainEl = document.getElementById('main-content');
          mainEl?.focus();
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          mainEl?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
        }}
      >
        跳至正文内容
      </a>

      <Header />

      <main id="main-content" className={isOverview ? 'main-container overview-container' : 'main-container'} tabIndex={-1}>
        {isOverview && <OverviewView initialMode={galaxyMode} />}
        {route.page === 'library' && <LibraryView />}
        {route.page === 'paper' && route.paperKey && (
          <PaperDetailView key={route.paperKey} paperKey={route.paperKey} />
        )}
        {route.page === 'compare' && <CompareView />}
      </main>

      <Footer />
      <QuickPeekDrawer />
      <CompareTray />

      {statusNotice && (
        <div className="live-toast" role="status" aria-live="polite">
          {statusNotice}
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => {
  const [locked, setLocked] = useState<boolean>(() => isGateRequired());

  if (locked) {
    return <PassphraseGate onUnlock={() => setLocked(false)} />;
  }

  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
};

export default App;
