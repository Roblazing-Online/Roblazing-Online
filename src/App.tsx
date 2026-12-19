import React, { useEffect, useState } from 'react';
import { theme } from './theme';
import { GlobalStyles } from './GlobalStyles';
import type { SessionUser } from './types';
import { getCurrentSessionUser, logout } from './lib/auth';
import { AuthScreen } from './components/AuthScreen';
import { Header } from './components/Header';
import { Forum } from './components/Forum';
import { Board } from './components/Board';
import { Topic } from './components/Topic';
import { Profile } from './components/Profile';
import { Members } from './components/Members';
import { Rules } from './components/Rules';

document.documentElement.lang = 'ru';

type View =
  | { name: 'forum' }
  | { name: 'board'; boardId: string }
  | { name: 'topic'; boardId: string; topicId: string }
  | { name: 'members' }
  | { name: 'rules' }
  | { name: 'profile' };

export const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [view, setView] = useState<View>({ name: 'forum' });

  useEffect(() => {
    getCurrentSessionUser()
      .then(setUser)
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setView({ name: 'forum' });
  };

  if (loading) {
    return (
      <div style={styles.loading}>
        <GlobalStyles />
        <span style={{ color: theme.textMuted }}>Загрузка…</span>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <GlobalStyles />
        <AuthScreen onLoggedIn={setUser} />
      </>
    );
  }

  const activeNav = view.name === 'forum' || view.name === 'board' || view.name === 'topic' ? 'forum' : view.name;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: theme.bg, fontFamily: theme.fontFamily }}>
      <GlobalStyles />
      <Header
        user={user}
        active={activeNav as any}
        onNavigate={(v) => setView({ name: v })}
        onLogout={handleLogout}
      />
      {view.name === 'forum' && <Forum user={user} onOpenBoard={(boardId) => setView({ name: 'board', boardId })} />}
      {view.name === 'board' && (
        <Board
          user={user}
          boardId={view.boardId}
          onBack={() => setView({ name: 'forum' })}
          onOpenTopic={(topicId) => setView({ name: 'topic', boardId: view.boardId, topicId })}
        />
      )}
      {view.name === 'topic' && (
        <Topic user={user} boardId={view.boardId} topicId={view.topicId} onBack={() => setView({ name: 'board', boardId: view.boardId })} />
      )}
      {view.name === 'members' && <Members />}
      {view.name === 'rules' && <Rules />}
      {view.name === 'profile' && <Profile user={user} onUpdated={setUser} onBack={() => setView({ name: 'forum' })} />}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  loading: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.bg,
    fontFamily: theme.fontFamily,
  },
};
