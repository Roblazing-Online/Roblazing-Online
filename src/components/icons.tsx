import React from 'react';

type IconProps = { size?: number; color?: string };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none' as const,
});

export const MegaphoneIcon: React.FC<IconProps> = ({ size = 18, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <path d="M3 10v4a1 1 0 0 0 1 1h2l5 4V5L6 9H4a1 1 0 0 0-1 1Z" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M17 7a5 5 0 0 1 0 10M20 5a8 8 0 0 1 0 14" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const BookIcon: React.FC<IconProps> = ({ size = 18, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const RocketIcon: React.FC<IconProps> = ({ size = 18, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <path
      d="M12 2.5c3 1.3 5 4.3 5 8 0 2-1 4.5-2.3 6l-1 2.5-1.7-3H9l-1.7 3-1-2.5C5 15 4 12.5 4 10.5c0-3.7 2-6.7 5-8"
      stroke={color}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="9" r="1.8" stroke={color} strokeWidth="1.6" />
  </svg>
);

export const GraduationIcon: React.FC<IconProps> = ({ size = 18, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <path d="M2 8.5 12 4l10 4.5-10 4.5-10-4.5Z" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M6 11v4.5c0 1.5 2.7 3 6 3s6-1.5 6-3V11" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M21 9.5V15" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const BulbIcon: React.FC<IconProps> = ({ size = 18, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <path d="M9 18h6M10 21h4" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    <path
      d="M7 10a5 5 0 1 1 8.5 3.6c-.7.7-1.2 1.4-1.3 2.4H9.8c-.1-1-.6-1.7-1.3-2.4A5 5 0 0 1 7 10Z"
      stroke={color}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

export const ChatIcon: React.FC<IconProps> = ({ size = 18, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <path
      d="M4 5.5h16v10H9l-4 3.5v-3.5H4v-10Z"
      stroke={color}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

export const ShieldIcon: React.FC<IconProps> = ({ size = 18, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <path d="M12 3 5 5.5v5c0 5 3 8.3 7 10 4-1.7 7-5 7-10v-5L12 3Z" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

export const GearIcon: React.FC<IconProps> = ({ size = 18, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.6" />
    <path
      d="M19 12a7 7 0 0 0-.1-1.1l1.8-1.4-1.6-2.8-2.1.6a7 7 0 0 0-1.9-1.1L14.6 3h-3.2l-.5 2.2a7 7 0 0 0-1.9 1.1l-2.1-.6-1.6 2.8 1.8 1.4A7 7 0 0 0 7 12c0 .4 0 .7.1 1.1l-1.8 1.4 1.6 2.8 2.1-.6c.6.5 1.2.9 1.9 1.1l.5 2.2h3.2l.5-2.2a7 7 0 0 0 1.9-1.1l2.1.6 1.6-2.8-1.8-1.4c.1-.4.1-.7.1-1.1Z"
      stroke={color}
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);

export const FlameIcon: React.FC<IconProps> = ({ size = 18, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <path
      d="M12 2.5c1 2 .4 3.3-.6 4.5-1.3 1.6-2.4 3-2.4 5a3 3 0 0 0 3 3c-1-1-1-2.3-.2-3.3.3 1 1 1.7 1 2.8a3 3 0 0 1-3 3.5 5.5 5.5 0 0 1-5.3-5.8C4 8.5 7.5 5 12 2.5Z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

export const SearchIcon: React.FC<IconProps> = ({ size = 18, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <circle cx="10.5" cy="10.5" r="6" stroke={color} strokeWidth="1.6" />
    <path d="M20 20l-4.5-4.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const ChevronIcon: React.FC<IconProps & { direction?: 'up' | 'down' }> = ({
  size = 16,
  color = 'currentColor',
  direction = 'down',
}) => (
  <svg
    {...base(size)}
    style={{ transform: direction === 'up' ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }}
  >
    <path d="M6 9l6 6 6-6" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PlusIcon: React.FC<IconProps> = ({ size = 16, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <path d="M12 5v14M5 12h14" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const UsersIcon: React.FC<IconProps> = ({ size = 16, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <circle cx="9" cy="8" r="3" stroke={color} strokeWidth="1.6" />
    <path d="M3.5 19c.5-3 2.6-5 5.5-5s5 2 5.5 5" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    <path d="M16 9a2.5 2.5 0 1 0 0-5" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    <path d="M15 14c2.3.4 3.8 2.1 4.3 5" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const LoginIcon: React.FC<IconProps> = ({ size = 16, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <path d="M10 17l5-5-5-5M15 12H3" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M21 4v16" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

export const LogoutIcon: React.FC<IconProps> = ({ size = 16, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <path d="M14 7l-5 5 5 5M9 12h12" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3 4v16" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ size = 16, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <path d="M4 12.5l5 5L20 7" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ size = 16, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const ClockIcon: React.FC<IconProps> = ({ size = 14, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="8.5" stroke={color} strokeWidth="1.6" />
    <path d="M12 7.5V12l3 2" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PencilIcon: React.FC<IconProps> = ({ size = 14, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <path
      d="M15.5 4.5l4 4L8 20H4v-4L15.5 4.5Z"
      stroke={color}
      strokeWidth="1.6"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  </svg>
);

export const TrashIcon: React.FC<IconProps> = ({ size = 14, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <path
      d="M5 7h14M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2M7 7l1 13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-13"
      stroke={color}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const PinIcon: React.FC<IconProps & { filled?: boolean }> = ({ size = 14, color = 'currentColor', filled = false }) => (
  <svg {...base(size)}>
    <path
      d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"
      stroke={color}
      strokeWidth="1.6"
      strokeLinejoin="round"
      fill={filled ? color : 'none'}
    />
    <circle cx="12" cy="9.5" r="2.3" stroke={color} strokeWidth="1.4" fill={filled ? '#ffffff' : 'none'} />
  </svg>
);

export const CameraIcon: React.FC<IconProps> = ({ size = 16, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <path
      d="M4 8.5a1.5 1.5 0 0 1 1.5-1.5h1.2l.9-1.4a1.5 1.5 0 0 1 1.3-.6h2.2a1.5 1.5 0 0 1 1.3.6l.9 1.4h1.2A1.5 1.5 0 0 1 16 8.5v8A1.5 1.5 0 0 1 14.5 18h-9A1.5 1.5 0 0 1 4 16.5v-8Z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <circle cx="10" cy="12.5" r="2.6" stroke={color} strokeWidth="1.5" />
  </svg>
);

export const TrophyIcon: React.FC<IconProps> = ({ size = 14, color = 'currentColor' }) => (
  <svg {...base(size)}>
    <path d="M8 4h8v4a4 4 0 0 1-4 4 4 4 0 0 1-4-4V4Z" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M8 5H5.5A1.5 1.5 0 0 0 4 6.5c0 1.8 1.4 3.2 3.2 3.4M16 5h2.5A1.5 1.5 0 0 1 20 6.5c0 1.8-1.4 3.2-3.2 3.4" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    <path d="M12 12v3M9 20h6M10 17h4v3h-4v-3Z" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

// The Roblazing Online brand mark: a bold slanted "R" with an angular,
// dynamic leg and a diagonal speed-cut accent, matching the project's logo.
export const RoblazingMarkIcon: React.FC<{ size?: number }> = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M3 2H10.5C14.5 2 17 4.2 17 7.3C17 9.8 15.4 11.6 13 12.3L18 22H13L8.7 13.4H7V22H3V2Z"
      fill="#2f6fe4"
    />
    <path d="M7 5.3H10C11.4 5.3 12.3 6.2 12.3 7.4C12.3 8.6 11.4 9.5 10 9.5H7V5.3Z" fill="#0a0e1a" />
    <path d="M10.3 13.6L13 12.5L15.6 18.2H12.4L10.3 13.6Z" fill="#0a0e1a" fillOpacity="0.4" />
  </svg>
);

export const BOARD_ICONS: Record<string, React.FC<IconProps>> = {
  megaphone: MegaphoneIcon,
  book: BookIcon,
  rocket: RocketIcon,
  graduation: GraduationIcon,
  bulb: BulbIcon,
  chat: ChatIcon,
  shield: ShieldIcon,
  gear: GearIcon,
  flame: FlameIcon,
};

export const BOARD_ICON_OPTIONS: Array<{ key: string; label: string }> = [
  { key: 'megaphone', label: 'Новости' },
  { key: 'book', label: 'Правила' },
  { key: 'rocket', label: 'Обновления' },
  { key: 'graduation', label: 'Помощь' },
  { key: 'bulb', label: 'Идеи' },
  { key: 'chat', label: 'Общение' },
  { key: 'shield', label: 'Поддержка' },
  { key: 'gear', label: 'Технический' },
  { key: 'flame', label: 'Общее' },
];

export const BOARD_COLOR_OPTIONS = ['#3b7cf0', '#8a5cf0', '#2fae72', '#d99a2b', '#e0503a', '#ff7a1a'];
