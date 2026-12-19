import React, { useEffect, useState } from 'react';
import { theme } from '../theme';
import type { BoardRecord, SessionUser, TopicRecord } from '../types';
import { getBoard } from '../lib/boards';
import { listTopicsInBoard, createTopic, createPost, editTopicTitle, deleteTopic, setTopicPinned } from '../lib/forum';
import { BOARD_ICONS, FlameIcon, PlusIcon, PencilIcon, TrashIcon, PinIcon } from './icons';
import { EditedBadge } from './Badges';

interface Props {
  user: SessionUser | null;
  boardId: string;
  onBack: () => void;
  onOpenTopic: (topicId: string) => void;
  onRequireLogin: () => void;
}

export const Board: React.FC<Props> = ({ user, boardId, onBack, onOpenTopic, onRequireLogin }) => {
  const [board, setBoard] = useState<BoardRecord | null>(null);
  const [topics, setTopics] = useState<TopicRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [editing, setEditing] = useState<TopicRecord | null>(null);
  const [error, setError] = useState('');

  const load = async () => {
    const [b, t] = await Promise.all([getBoard(boardId), listTopicsInBoard(boardId)]);
    setBoard(b);
    setTopics(t);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId]);

  const canCreate = board && (board.allowUserTopics || user?.role === 'admin');
  const canModify = (t: TopicRecord) => !!user && (user.role === 'admin' || user.id === t.createdBy);

  const handleCreate = async (title: string, message: string) => {
    if (!user) return;
    const res = await createTopic(boardId, title, user.id);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    const postRes = await createPost(boardId, res.topicId, user.id, message);
    if (!postRes.ok) setError(postRes.error);
    setShowNew(false);
    await load();
  };

  const handleNewClick = () => {
    if (!user) {
      onRequireLogin();
      return;
    }
    setShowNew(true);
  };

  const IconComp = board ? BOARD_ICONS[board.icon] ?? FlameIcon : FlameIcon;

  return (
    <div style={styles.page}>
      <button type="button" style={styles.back} onClick={onBack}>
        ← Ко всем разделам
      </button>

      {loading && <div style={{ color: theme.textMuted }}>Загрузка…</div>}
      {error && <div style={styles.error}>{error}</div>}

      {!loading && board && (
        <>
          <div style={styles.header}>
            <span style={{ ...styles.iconTile, backgroundColor: `${board.color}26` }}>
              <IconComp size={22} color={board.color} />
            </span>
            <div>
              <h1 style={{ margin: 0, fontSize: 20, color: theme.text }}>{board.title}</h1>
              <p style={{ margin: '4px 0 0', fontSize: 13.5, color: theme.textMuted }}>{board.description}</p>
            </div>
            {canCreate ? (
              <button type="button" style={styles.createBtn} onClick={handleNewClick}>
                <PlusIcon size={14} />
                Новая тема
              </button>
            ) : (
              <span style={{ marginLeft: 'auto', fontSize: 12, color: theme.textFaint }}>Темы здесь создаёт только администрация</span>
            )}
          </div>

          {topics.length === 0 && <div style={styles.empty}>Тем пока нет.</div>}

          <div style={styles.list}>
            {topics.map((t, idx) => (
              <div
                key={t.id}
                style={{
                  ...styles.row,
                  borderTop: idx === 0 ? 'none' : `1px solid ${theme.panelBorder}`,
                  ...(t.pinned ? { backgroundColor: theme.accentSoft, borderLeft: `3px solid ${theme.accent}` } : { borderLeft: '3px solid transparent' }),
                }}
                onClick={() => onOpenTopic(t.id)}
              >
                <div style={styles.rowMain}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    {t.pinned && <span style={styles.pinnedBadge}>Закреплено</span>}
                    <span style={{ fontWeight: 700, color: theme.text }}>{t.title}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 6, fontSize: 12, color: theme.textFaint, flexWrap: 'wrap', marginTop: 4 }}>
                    <span>{t.createdByName}</span>
                    {t.createdByRole === 'admin' && <span style={styles.devTag}>Разработчик</span>}
                    {t.editedAt && <EditedBadge editedAt={t.editedAt} />}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 60 }}>
                    <span style={{ fontWeight: 700, color: theme.accent }}>{t.postCount}</span>
                    <span style={{ fontSize: 10, color: theme.textFaint }}>ответов</span>
                  </div>
                  {(user?.role === 'admin' || canModify(t)) && (
                    <div style={{ display: 'flex', gap: 4 }} onClick={(e) => e.stopPropagation()}>
                      {user?.role === 'admin' && (
                        <button type="button" style={styles.iconBtn} onClick={() => setTopicPinned(t.id, !t.pinned).then(load)}>
                          <PinIcon size={13} filled={t.pinned} color={t.pinned ? theme.accent : theme.textMuted} />
                        </button>
                      )}
                      {canModify(t) && (
                        <>
                          <button type="button" style={styles.iconBtn} onClick={() => setEditing(t)}>
                            <PencilIcon size={14} color={theme.textMuted} />
                          </button>
                          <button
                            type="button"
                            style={styles.iconBtn}
                            onClick={() => deleteTopic(t.id).then(load)}
                          >
                            <TrashIcon size={14} color={theme.danger} />
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {showNew && <NewTopicModal onClose={() => setShowNew(false)} onCreate={handleCreate} />}
      {editing && (
        <EditTopicModal
          initial={editing.title}
          onClose={() => setEditing(null)}
          onSave={async (title) => {
            await editTopicTitle(editing.id, title);
            setEditing(null);
            await load();
          }}
        />
      )}
    </div>
  );
};

const NewTopicModal: React.FC<{ onClose: () => void; onCreate: (title: string, message: string) => Promise<void> }> = ({
  onClose,
  onCreate,
}) => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 style={{ margin: 0, color: theme.text }}>Новая тема</h3>
        <input style={styles.input} placeholder="Название темы" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
        <textarea style={{ ...styles.input, resize: 'vertical' }} rows={4} placeholder="Сообщение" value={message} onChange={(e) => setMessage(e.target.value)} />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" style={styles.secondaryBtn} onClick={onClose}>
            Отмена
          </button>
          <button
            type="button"
            style={styles.primaryBtn}
            disabled={busy || !title.trim() || !message.trim()}
            onClick={async () => {
              setBusy(true);
              await onCreate(title, message);
              setBusy(false);
            }}
          >
            {busy ? 'Создание…' : 'Создать'}
          </button>
        </div>
      </div>
    </div>
  );
};

const EditTopicModal: React.FC<{ initial: string; onClose: () => void; onSave: (title: string) => Promise<void> }> = ({
  initial,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState(initial);
  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 style={{ margin: 0, color: theme.text }}>Редактировать тему</h3>
        <input style={styles.input} value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" style={styles.secondaryBtn} onClick={onClose}>
            Отмена
          </button>
          <button type="button" style={styles.primaryBtn} onClick={() => onSave(title)}>
            Сохранить
          </button>
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: { maxWidth: 900, margin: '0 auto', padding: '24px 20px 60px', boxSizing: 'border-box' },
  back: { background: 'none', border: 'none', color: theme.textMuted, fontSize: 13, fontWeight: 600, cursor: 'pointer', padding: 0, marginBottom: 18 },
  error: { fontSize: 13, color: theme.danger, backgroundColor: theme.dangerBg, borderRadius: 6, padding: '8px 10px', marginBottom: 14 },
  header: { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20, paddingBottom: 18, borderBottom: `1px solid ${theme.panelBorder}`, flexWrap: 'wrap' },
  iconTile: { width: 46, height: 46, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  createBtn: { marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px', borderRadius: 8, border: 'none', backgroundImage: theme.gradientAccent, color: theme.accentText, fontWeight: 700, cursor: 'pointer' },
  empty: { color: theme.textMuted, padding: 24, textAlign: 'center', backgroundColor: theme.panel, border: `1px solid ${theme.panelBorder}`, borderRadius: theme.radius },
  list: { display: 'flex', flexDirection: 'column', backgroundColor: theme.panel, border: `1px solid ${theme.panelBorder}`, borderRadius: theme.radius, overflow: 'hidden' },
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, padding: '14px 18px', cursor: 'pointer' },
  rowMain: { minWidth: 0 },
  pinnedBadge: { fontSize: 10, fontWeight: 700, color: theme.accentText, backgroundImage: theme.gradientAccent, borderRadius: 999, padding: '2px 8px' },
  devTag: { fontSize: 10, fontWeight: 700, color: theme.accentText, backgroundColor: theme.adminBadge, borderRadius: 999, padding: '1px 7px' },
  iconBtn: { width: 28, height: 28, borderRadius: 7, border: `1px solid ${theme.panelBorder}`, backgroundColor: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
  overlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(4,6,13,0.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 200 },
  modal: { width: '100%', maxWidth: 420, backgroundColor: theme.panel, border: `1px solid ${theme.panelBorder}`, borderRadius: theme.radius, padding: 22, display: 'flex', flexDirection: 'column', gap: 12 },
  input: { width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 8, border: `1px solid ${theme.panelBorder}`, backgroundColor: theme.input, color: theme.text, fontSize: 14, outline: 'none' },
  secondaryBtn: { padding: '9px 16px', borderRadius: 7, border: `1px solid ${theme.panelBorder}`, backgroundColor: 'transparent', color: theme.textMuted, fontWeight: 600, cursor: 'pointer' },
  primaryBtn: { padding: '9px 18px', borderRadius: 7, border: 'none', backgroundImage: theme.gradientAccent, color: theme.accentText, fontWeight: 700, cursor: 'pointer' },
};
