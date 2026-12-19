import React from 'react';
import { theme } from '../theme';

const SECTIONS = [
  {
    title: 'Общие правила',
    items: [
      'Уважайте других игроков и администрацию проекта.',
      'Запрещены оскорбления, травля и разжигание конфликтов.',
    ],
  },
  {
    title: 'Правила ролевой игры',
    items: ['Соблюдайте баланс между игровым миром и реальностью.', 'Запрещён метагейминг и пауэргейминг.'],
  },
  {
    title: 'Правила форума',
    items: ['Темы создавайте в подходящем разделе.', 'Запрещён спам, флуд и реклама сторонних проектов.'],
  },
];

export const Rules: React.FC = () => (
  <div style={{ maxWidth: 760, margin: '0 auto', padding: '28px 20px 60px' }}>
    <h1 style={{ margin: 0, fontSize: 22, color: theme.text }}>Правила проекта</h1>
    <p style={{ margin: '4px 0 20px', color: theme.textMuted, fontSize: 13.5 }}>Прочитайте перед тем, как присоединиться</p>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {SECTIONS.map((s) => (
        <div key={s.title} style={{ backgroundColor: theme.panel, border: `1px solid ${theme.panelBorder}`, borderRadius: theme.radius, padding: 18 }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 15, color: theme.text }}>{s.title}</h3>
          <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {s.items.map((item) => (
              <li key={item} style={{ fontSize: 13.5, color: theme.textMuted }}>
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </div>
);
