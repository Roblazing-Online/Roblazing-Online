import React from 'react';
import { theme } from '../theme';
import type { SessionUser } from '../types';
import { RoblazingMarkIcon, ChatIcon, UsersIcon, BookIcon, LogoutIcon } from './icons';

export type View = 'forum' | 'members' | 'rules' | 'profile' | { board: string } | { topic: { boardId: string; topicId: string } };

interface Props {
  user: SessionUser;
  active: 'forum' | 'members' | 'rules' | 'profile' | 'other';
  onNavigate: (view: 'forum' | 'members' | 'rules' | 'profile') => void;
  onLogout: () => void;
}

export const Header: React.FC<Props> = ({ user, active, onNavigate, onLogout }) => (
  <header style={styles.header}>
    <div style={styles.left}>
      <button type="button" style={styles.brandBtn} onClick={() => onNavigate('forum')}>
        <RoblazingMarkIcon size={32} />
        <span style={styles.wordmark}>
          <span style={styles.top}>ROBLAZING</span>
          <span style={styles.bottom}>ONLINE</span>
        </span>
      </button>
      <nav style={styles.nav}>
        <NavBtn active={active === 'forum'} onClick={() => onNavigate('forum')} icon={<ChatIcon size={16} />}>
          Форум
        </NavBtn>
        <NavBtn active={active === 'members'} onClick={() => onNavigate('members')} icon={<UsersIcon size={16} />}>
          Участники
        </NavBtn>
        <NavBtn active={active === 'rules'} onClick={() => onNavigate('rules')} icon={<BookIcon size={16} />}>
          Правила
        </NavBtn>
      </nav>
    </div>
    <div style={styles.right}>
      <button type="button" style={styles.userBtn} onClick={() => onNavigate('profile')}>
        {user.avatarUrl ? (
          <img src={user.avatarUrl} alt="" style={styles.avatar} />
        ) : (
          <span style={styles.avatarFallback}>{user.displayName.slice(0, 1).toUpperCase()}</span>
        )}
        <span style={{ color: theme.text, fontSize: 14, fontWeight: 600 }}>{user.displayName}</span>
      </button>
      <button type="button" style={styles.logoutBtn} onClick={onLogout}>
        <LogoutIcon size={14} />
        Выйти
      </button>
    </div>
  </header>
);

const NavBtn: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; children: React.ReactNode }> = ({
  active,
  onClick,
  icon,
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 7,
      background: 'none',
      border: 'none',
      color: active ? theme.accent : theme.textMuted,
      fontSize: 13.5,
      fontWeight: 600,
      cursor: 'pointer',
      padding: '8px 12px',
      borderRadius: 7,
    }}
  >
    {icon}
    {children}
  </button>
);

const styles: Record<string, React.CSSProperties> = {
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 24px',
    backgroundColor: theme.bgElevated,
    borderBottom: `1px solid ${theme.panelBorder}`,
    flexWrap: 'wrap',
    gap: 14,
    position: 'sticky',
    top: 0,
  },
  left: { display: 'flex', alignItems: 'center', gap: 28, flexWrap: 'wrap' },
  brandBtn: { display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', cursor: 'pointer', padding: 0 },
  wordmark: { display: 'flex', flexDirection: 'column', lineHeight: 1.05, textAlign: 'left' },
  top: { color: theme.text, fontWeight: 800, fontSize: 15, letterSpacing: 0.5 },
  bottom: { color: theme.accent, fontWeight: 800, fontSize: 10.5, letterSpacing: 1.5 },
  nav: { display: 'flex', alignItems: 'center', gap: 4 },
  right: { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  userBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 9,
    background: 'none',
    border: `1px solid ${theme.panelBorder}`,
    borderRadius: 999,
    padding: '5px 14px 5px 5px',
    cursor: 'pointer',
  },
  avatar: { width: 26, height: 26, borderRadius: 999, objectFit: 'cover' },
  avatarFallback: {
    width: 26,
    height: 26,
    borderRadius: 999,
    backgroundImage: theme.gradientAccent,
    color: theme.accentText,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 12,
    fontWeight: 700,
  },
  logoutBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '8px 14px',
    borderRadius: 7,
    border: `1px solid ${theme.panelBorder}`,
    backgroundColor: 'transparent',
    color: theme.textMuted,
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
};
