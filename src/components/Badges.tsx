import React from 'react';
import { theme } from '../theme';
import { getRank } from '../lib/rank';
import { TrophyIcon } from './icons';
import type { UserRole } from '../types';

export const RankBadge: React.FC<{ createdAt: string; role: UserRole }> = ({ createdAt, role }) => {
  const rank = getRank(createdAt, role);
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        fontSize: 10.5,
        fontWeight: 700,
        color: rank.color,
        backgroundColor: `${rank.color}1f`,
        borderRadius: 999,
        padding: '2px 9px',
      }}
    >
      <TrophyIcon size={11} color={rank.color} />
      {rank.label}
    </span>
  );
};

export const EditedBadge: React.FC<{ editedAt: string }> = ({ editedAt }) => {
  let formatted = editedAt;
  try {
    formatted = new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(
      new Date(editedAt)
    );
  } catch {
    // keep raw value
  }
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        fontSize: 10.5,
        fontWeight: 600,
        color: theme.accent,
        backgroundColor: theme.accentSoft,
        borderRadius: 999,
        padding: '2px 8px',
      }}
    >
      Отредактировано {formatted}
    </span>
  );
};
