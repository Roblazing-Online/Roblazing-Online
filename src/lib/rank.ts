export interface RankInfo {
  label: string;
  color: string;
}

const DAY = 24 * 60 * 60 * 1000;

export function getRank(createdAt: string, role: 'admin' | 'user'): RankInfo {
  if (role === 'admin') return { label: 'Разработчик', color: '#ff8a3d' };
  const ageMs = Date.now() - new Date(createdAt).getTime();
  if (ageMs >= 30 * DAY) return { label: 'Старожил', color: '#8d6bf0' };
  if (ageMs >= 7 * DAY) return { label: 'Активный игрок', color: '#35c281' };
  return { label: 'Новичок', color: '#4c86f5' };
}
