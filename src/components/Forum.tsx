import React, { useEffect, useMemo, useState } from 'react';
import { theme } from '../theme';
import type { BoardRecord, SessionUser } from '../types';
import { listBoards, createBoard, deleteBoard } from '../lib/boards';
import { listAllProfiles } from '../lib/auth';
import { BOARD_ICONS, FlameIcon, PlusIcon, SearchIcon, BOARD_ICON_OPTIONS, BOARD_COLOR_OPTIONS } from './icons';

interface Props {
  user: SessionUser | null;
  onOpenBoard: (boardId: string) => void;
}

export const Forum: React.FC<Props> = ({ user, onOpenBoard }) => {
  const [boards, setBoards] = useState<BoardRecord[] | null>(null);
  const [memberCount, setMemberCount] = useState(0);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    const [boardList, profiles] = await Promise.all([listBoards(), listAllProfiles()]);
    setBoards(boardList);
    setMemberCount(profiles.length);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (!boards) return [];
    const q = search.trim().toLowerCase();
    if (!q) return boards;
    return boards.filter((b) => b.title.toLowerCase().includes(q) || b.section.toLowerCase().includes(q));
  }, [boards, search]);

  const sections = useMemo(() => {
    const order: string[] = [];
    const byName: Record<string, BoardRecord[]> = {};
    for (const b of filtered) {
      if (!byName[b.section]) {
        byName[b.section] = [];
        order.push(b.section);
      }
      byName[b.section].push(b);
    }
    return order.map((name) => ({ name, items: byName[name] }));
  }, [filtered]);

  const totals = useMemo(() => {
    const list = boards ?? [];
    return {
      topics: list.reduce((s, b) => s + b.topicCount, 0),
      posts: list.reduce((s, b) => s + b.postCount, 0),
      boards: list.length,
    };
  }, [boards]);

  const sectionNames = useMemo(() => Array.from(new Set((boards ?? []).map((b) => b.section))), [boards]);

  const handleDelete = async (id: string) => {
    await deleteBoard(id);
    await load();
  };

  return (
    <div style={styles.page}>
      <div style={styles.hero}>
        <h1 style={styles.heroTitle}>Форум проекта</h1>
        <p style={styles.heroSub}>Официальное сообщество Roblazing Online</p>
        <div style={styles.searchBox}>
          <SearchIcon size={16} color={theme.textFaint} />
          <input style={styles.searchInput} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Поиск по форуму…" />
        </div>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.layout}>
        <div style={styles.main}>
          {user?.role === 'admin' && (
            <button type="button" style={styles.createBtn} onClick={() => setShowCreate(true)}>
              <PlusIcon size={14} />
              Новый раздел
            </button>
          )}

          {boards === null && <div style={{ color: theme.textMuted }}>Загрузка…</div>}

          {sections.map((section) => (
            <div key={section.name} style={styles.sectionCard}>
              <div style={styles.sectionHeader}>
                <span style={styles.sectionBar} />
                <span style={styles.sectionTitle}>{section.name}</span>
              </div>
              {section.items.map((board, idx) => {
                const IconComp = BOARD_ICONS[board.icon] ?? FlameIcon;
                return (
                  <div
                    key={board.id}
                    style={{ ...styles.boardRow, borderTop: idx === 0 ? 'none' : `1px solid ${theme.panelBorder}` }}
                    onClick={() => onOpenBoard(board.id)}
                  >
                    <span style={{ ...styles.iconTile, backgroundColor: `${board.color}26` }}>
                      <IconComp size={18} color={board.color} />
                    </span>
                    <div style={styles.boardMain}>
                      <span style={styles.boardTitle}>{board.title}</span>
                      <span style={styles.boardDesc}>{board.description}</span>
                    </div>
                    <div style={styles.counts}>
                      <div style={styles.countCol}>
                        <span style={styles.countVal}>{board.topicCount}</span>
                        <span style={styles.countLabel}>темы</span>
                      </div>
                      <div style={styles.countCol}>
                        <span style={styles.countVal}>{board.postCount}</span>
                        <span style={styles.countLabel}>сообщения</span>
                      </div>
                    </div>
                    {user?.role === 'admin' && (
                      <button
                        type="button"
                        style={styles.deleteBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(board.id);
                        }}
                      >
                        Удалить
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div style={styles.side}>
          <div style={styles.statsCard}>
            <h3 style={{ margin: 0, fontSize: 14, color: theme.text }}>Статистика форума</h3>
            <StatRow label="Разделы" value={totals.boards} />
            <StatRow label="Темы" value={totals.topics} />
            <StatRow label="Сообщения" value={totals.posts} />
            <StatRow label="Участники" value={memberCount} />
          </div>
        </div>
      </div>

      {showCreate && (
        <CreateBoardModal
          sections={sectionNames.length ? sectionNames : ['Основной раздел']}
          onClose={() => setShowCreate(false)}
          onCreate={async (section, title, desc, icon, color, allow) => {
            const res = await createBoard(section, title, desc, icon, color, allow);
            if (!res.ok) {
              setError(res.error);
              return;
            }
            setShowCreate(false);
            await load();
          }}
        />
      )}
    </div>
  );
};

const StatRow: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: theme.textMuted }}>
    <span>{label}</span>
    <span style={{ color: theme.text, fontWeight: 700 }}>{value}</span>
  </div>
);

const CreateBoardModal: React.FC<{
  sections: string[];
  onClose: () => void;
  onCreate: (section: string, title: string, desc: string, icon: string, color: string, allow: boolean) => Promise<void>;
}> = ({ sections, onClose, onCreate }) => {
  const [section, setSection] = useState(sections[0]);
  const [customSection, setCustomSection] = useState('');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [icon, setIcon] = useState(BOARD_ICON_OPTIONS[0].key);
  const [color, setColor] = useState(BOARD_COLOR_OPTIONS[0]);
  const [allow, setAllow] = useState(true);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!title.trim()) return;
    setBusy(true);
    const finalSection = section === '__new__' ? customSection : section;
    await onCreate(finalSection, title, desc, icon, color, allow);
    setBusy(false);
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 style={{ margin: 0, color: theme.text }}>Новый раздел</h3>
        <select style={styles.input} value={section} onChange={(e) => setSection(e.target.value)}>
          {sections.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
          <option value="__new__">+ Новая группа…</option>
        </select>
        {section === '__new__' && (
          <input style={styles.input} placeholder="Название группы" value={customSection} onChange={(e) => setCustomSection(e.target.value)} />
        )}
        <input style={styles.input} placeholder="Название раздела" value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea style={{ ...styles.input, resize: 'vertical' }} placeholder="Описание" rows={2} value={desc} onChange={(e) => setDesc(e.target.value)} />
        <label style={{ display: 'flex', gap: 8, color: theme.text, fontSize: 13, alignItems: 'center' }}>
          <input type="checkbox" checked={allow} onChange={(e) => setAllow(e.target.checked)} />
          Разрешить обычным игрокам создавать темы здесь
        </label>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" style={styles.secondaryBtn} onClick={onClose}>
            Отмена
          </button>
          <button type="button" style={styles.primaryBtn} onClick={submit} disabled={busy}>
            {busy ? 'Создание…' : 'Создать'}
          </button>
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: { maxWidth: 1100, margin: '0 auto', padding: '24px 20px 40px', boxSizing: 'border-box' },
  hero: {
    backgroundImage: theme.gradientHero,
    border: `1px solid ${theme.panelBorder}`,
    borderRadius: theme.radius,
    padding: 32,
    marginBottom: 20,
  },
  heroTitle: { margin: 0, fontSize: 26, fontWeight: 800, color: theme.text },
  heroSub: { margin: '6px 0 0', color: theme.textMuted, fontSize: 14 },
  searchBox: {
    marginTop: 14,
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    backgroundColor: theme.input,
    border: `1px solid ${theme.panelBorder}`,
    borderRadius: 9,
    padding: '10px 14px',
    maxWidth: 420,
  },
  searchInput: { flex: 1, background: 'none', border: 'none', outline: 'none', color: theme.text, fontSize: 14 },
  error: { fontSize: 13, color: theme.danger, backgroundColor: theme.dangerBg, borderRadius: 6, padding: '8px 10px', marginBottom: 14 },
  layout: { display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' },
  main: { flex: '2 1 480px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 },
  side: { flex: '1 1 260px', minWidth: 240 },
  createBtn: {
    alignSelf: 'flex-end',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '9px 14px',
    borderRadius: 8,
    border: 'none',
    backgroundImage: theme.gradientAccent,
    color: theme.accentText,
    fontWeight: 700,
    cursor: 'pointer',
  },
  sectionCard: { backgroundColor: theme.panel, border: `1px solid ${theme.panelBorder}`, borderRadius: theme.radius, overflow: 'hidden' },
  sectionHeader: { display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px' },
  sectionBar: { width: 3, height: 16, borderRadius: 2, backgroundColor: theme.accent },
  sectionTitle: { fontSize: 14.5, fontWeight: 700, color: theme.text },
  boardRow: { display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', cursor: 'pointer' },
  iconTile: { width: 40, height: 40, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  boardMain: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 },
  boardTitle: { fontSize: 14.5, fontWeight: 700, color: theme.text },
  boardDesc: { fontSize: 12.5, color: theme.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  counts: { display: 'flex', gap: 18, flexShrink: 0 },
  countCol: { display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 52 },
  countVal: { fontSize: 14, fontWeight: 700, color: theme.text },
  countLabel: { fontSize: 10, color: theme.textFaint },
  deleteBtn: {
    padding: '6px 10px',
    borderRadius: 6,
    border: `1px solid ${theme.panelBorder}`,
    backgroundColor: 'transparent',
    color: theme.danger,
    fontSize: 11.5,
    fontWeight: 600,
    cursor: 'pointer',
  },
  statsCard: { backgroundColor: theme.panel, border: `1px solid ${theme.panelBorder}`, borderRadius: theme.radius, padding: 18, display: 'flex', flexDirection: 'column', gap: 10 },
  overlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(4,6,13,0.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 200 },
  modal: { width: '100%', maxWidth: 420, backgroundColor: theme.panel, border: `1px solid ${theme.panelBorder}`, borderRadius: theme.radius, padding: 22, display: 'flex', flexDirection: 'column', gap: 12 },
  input: { width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 8, border: `1px solid ${theme.panelBorder}`, backgroundColor: theme.input, color: theme.text, fontSize: 14, outline: 'none' },
  secondaryBtn: { padding: '9px 16px', borderRadius: 7, border: `1px solid ${theme.panelBorder}`, backgroundColor: 'transparent', color: theme.textMuted, fontWeight: 600, cursor: 'pointer' },
  primaryBtn: { padding: '9px 18px', borderRadius: 7, border: 'none', backgroundImage: theme.gradientAccent, color: theme.accentText, fontWeight: 700, cursor: 'pointer' },
};
