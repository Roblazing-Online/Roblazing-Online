import React, { useEffect, useState } from 'react';
import { theme } from '../theme';
import type { Profile as ProfileType } from '../types';
import { listAllProfiles } from '../lib/auth';
import { RankBadge } from './Badges';

export const Members: React.FC = () => {
  const [users, setUsers] = useState<ProfileType[] | null>(null);

  useEffect(() => {
    listAllProfiles().then(setUsers);
  }, []);

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '28px 20px 60px' }}>
      <h1 style={{ margin: 0, fontSize: 22, color: theme.text }}>Участники форума</h1>
      <p style={{ margin: '4px 0 20px', color: theme.textMuted, fontSize: 13.5 }}>Все зарегистрированные игроки Roblazing Online</p>
      {users === null && <div style={{ color: theme.textMuted }}>Загрузка…</div>}
      {users && (
        <div style={{ backgroundColor: theme.panel, border: `1px solid ${theme.panelBorder}`, borderRadius: theme.radius, overflow: 'hidden' }}>
          {users.map((u) => (
            <div
              key={u.id}
              style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 16px', borderBottom: `1px solid ${theme.panelBorder}` }}
            >
              <span style={{ width: 34, height: 34, borderRadius: 9, backgroundColor: theme.input, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {u.avatarUrl ? (
                  <img src={u.avatarUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ color: theme.textMuted, fontWeight: 700 }}>{u.displayName.slice(0, 1).toUpperCase()}</span>
                )}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, color: theme.text, fontSize: 14 }}>{u.displayName}</div>
                <div style={{ fontSize: 11.5, color: theme.textFaint }}>На форуме с {formatDate(u.createdAt)}</div>
              </div>
              <RankBadge createdAt={u.createdAt} role={u.role} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
