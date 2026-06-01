import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { initNovus, initNovusAnonymous } from './lib/analytics';
import type { Page } from './lib/types';
import type { Session } from '@supabase/supabase-js';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import NewAnalysisPage from './pages/NewAnalysisPage';
import AnalysisPage from './pages/AnalysisPage';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [page, setPage] = useState<Page>('landing');
  const [currentProtocolId, setCurrentProtocolId] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        setPage('dashboard');
        initNovus(session.user);
      } else {
        initNovusAnonymous();
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setSession(session);
      if (!session) {
        setPage('landing');
        initNovusAnonymous();
      } else {
        initNovus(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const navigate = (p: Page, protocolId?: string) => {
    setPage(p);
    if (protocolId) setCurrentProtocolId(protocolId);
  };

  const handleAuth = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setPage('login');
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setPage('landing');
    setCurrentProtocolId(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Loading ProtocolMatch AI...</p>
        </div>
      </div>
    );
  }

  if (page === 'landing') return <LandingPage onAuth={handleAuth} />;
  if (page === 'login') return <AuthPage mode={authMode} onModeChange={setAuthMode} onSuccess={() => navigate('dashboard')} onBack={() => navigate('landing')} />;
  if (!session) return <LandingPage onAuth={handleAuth} />;

  return (
    <>
      {page === 'dashboard' && (
        <DashboardPage
          session={session}
          onSignOut={handleSignOut}
          onNewAnalysis={() => navigate('new-analysis')}
          onViewAnalysis={(id) => navigate('analysis', id)}
        />
      )}
      {page === 'new-analysis' && (
        <NewAnalysisPage
          session={session}
          onBack={() => navigate('dashboard')}
          onComplete={(id) => navigate('analysis', id)}
          onSignOut={handleSignOut}
        />
      )}
      {page === 'analysis' && currentProtocolId && (
        <AnalysisPage
          session={session}
          protocolId={currentProtocolId}
          onBack={() => navigate('dashboard')}
          onSignOut={handleSignOut}
        />
      )}
    </>
  );
}
