import React, { useEffect, useState } from 'react';
import { theme } from '../theme';
import type { PostRecord, SessionUser, TopicRecord } from '../types';
import { getTopic, listPosts, createPost, editPost, deletePost, deleteTopic } from '../lib/forum';
import { EditedBadge } from './Badges';
import { PencilIcon, TrashIcon } from './icons';

interface Props {
  user: SessionUser | null;
  boardId: string;
  topicId: string;
  onBack: () => void;
  onRequireLogin: () => void;
}

export const Topic: React.FC<Props> = ({ user, boardId, topicId, onBack, onRequireLogin }) => {
  const [topic, setTopic] = useState<TopicRecord | null>(null);
  const [posts, setPosts] = useState<PostRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    const [t, p] = await Promise.all([getTopic(topicId), listPosts(topicId)]);
    setTopic(t);
    setPosts(p);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId]);

  const handleSend = async () => {
    if (!user) return;
    if (!content.trim()) return;
    setSending(true);
    const res = await createPost(boardId, topicId, user.id, content);
    if (!res.ok) setError(res.error);
    else setContent('');
    await load();
    setSending(false);
  };

  const canModify = (p: PostRecord) => !!user && (user.role === 'admin' || user.id === p.authorId);

  const handleDeletePost = async (post: PostRecord, isFirst: boolean) => {
    if (isFirst) {
      await deleteTopic(topicId);
      setDeleted(true);
      return;
    }
    await deletePost(post.id);
    await load();
  };

  return (
    <div style={styles.page}>
      <button type="button" style={styles.back} onClick={onBack}>
        ← К разделу
      </button>

      {loading && <div style={{ color: theme.textMuted }}>Загрузка…</div>}
      {error && <div style={styles.error}>{error}</div>}

      {!loading && !deleted && topic && (
        <>
          <div style={styles.header}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 style={{ margin: 0, fontSize: 21, color: theme.text }}>{topic.title}</h1>
              {topic.editedAt && <EditedBadge editedAt={topic.editedAt} />}
            </div>
            <div style={{ marginTop: 10, fontSize: 12, color: theme.textFaint, display: 'flex', gap: 8, alignItems: 'center' }}>
              <span>Автор: {topic.createdByName}</span>
              {topic.createdByRole === 'admin' && <span style={styles.devTag}>Разработчик</span>}
            </div>
          </div>

          <div style={styles.posts}>
            {posts.length === 0 && <div style={styles.empty}>Сообщений пока нет.</div>}
            {posts.map((post, idx) => (
              <PostCard
                key={post.id}
                post={post}
                canModify={canModify(post)}
                onEdit={(text) => editPost(post.id, text).then(load)}
                onDelete={() => handleDeletePost(post, idx === 0)}
              />
            ))}
          </div>

          <div style={styles.composer}>
            {user ? (
              <>
                <textarea
                  style={{ ...styles.input, resize: 'vertical' }}
                  rows={3}
                  placeholder="Написать сообщение…"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
                <button type="button" style={styles.sendBtn} onClick={handleSend} disabled={sending || !content.trim()}>
                  {sending ? 'Отправка…' : 'Отправить'}
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <span style={{ color: theme.textMuted, fontSize: 13.5 }}>Войдите, чтобы ответить в этой теме.</span>
                <button type="button" style={styles.sendBtn} onClick={onRequireLogin}>
                  Войти
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {!loading && (deleted || !topic) && <div style={styles.empty}>Эта тема была удалена.</div>}
    </div>
  );
};

const PostCard: React.FC<{
  post: PostRecord;
  canModify: boolean;
  onEdit: (text: string) => Promise<void>;
  onDelete: () => Promise<void>;
}> = ({ post, canModify, onEdit, onDelete }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(post.content);

  return (
    <div style={styles.postCard}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
        <span style={{ fontWeight: 700, color: theme.text, fontSize: 13.5 }}>{post.authorName}</span>
        {post.authorRole === 'admin' && <span style={styles.devTag}>Разработчик</span>}
        {post.editedAt && <EditedBadge editedAt={post.editedAt} />}
        {canModify && !editing && (
          <div style={{ display: 'flex', gap: 4, marginLeft: 'auto' }}>
            <button type="button" style={styles.iconBtn} onClick={() => setEditing(true)}>
              <PencilIcon size={13} color={theme.textMuted} />
            </button>
            <button type="button" style={styles.iconBtn} onClick={onDelete}>
              <TrashIcon size={13} color={theme.danger} />
            </button>
          </div>
        )}
      </div>
      {editing ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <textarea style={{ ...styles.input, resize: 'vertical' }} rows={3} value={draft} onChange={(e) => setDraft(e.target.value)} />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" style={styles.secondaryBtn} onClick={() => setEditing(false)}>
              Отмена
            </button>
            <button
              type="button"
              style={styles.primaryBtn}
              onClick={async () => {
                await onEdit(draft);
                setEditing(false);
              }}
            >
              Сохранить
            </button>
          </div>
        </div>
      ) : (
        <p style={{ margin: 0, color: theme.text, fontSize: 14, lineHeight: 1.55, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
          {post.content}
        </p>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: { maxWidth: 760, margin: '0 auto', padding: '24px 20px 60px', boxSizing: 'border-box' },
  back: { background: 'none', border: 'none', color: theme.textMuted, fontSize: 13, fontWeight: 600, cursor: 'pointer', padding: 0, marginBottom: 18 },
  error: { fontSize: 13, color: theme.danger, backgroundColor: theme.dangerBg, borderRadius: 6, padding: '8px 10px', marginBottom: 14 },
  header: { marginBottom: 20, paddingBottom: 16, borderBottom: `1px solid ${theme.panelBorder}` },
  devTag: { fontSize: 10, fontWeight: 700, color: theme.accentText, backgroundColor: theme.adminBadge, borderRadius: 999, padding: '1px 7px' },
  posts: { display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 },
  empty: { color: theme.textMuted, padding: 20, textAlign: 'center', backgroundColor: theme.panel, border: `1px solid ${theme.panelBorder}`, borderRadius: theme.radius },
  postCard: { backgroundColor: theme.panel, border: `1px solid ${theme.panelBorder}`, borderRadius: theme.radius, padding: '14px 16px' },
  composer: { display: 'flex', flexDirection: 'column', gap: 10, backgroundColor: theme.panel, border: `1px solid ${theme.panelBorder}`, borderRadius: theme.radius, padding: 14 },
  input: { width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 8, border: `1px solid ${theme.panelBorder}`, backgroundColor: theme.input, color: theme.text, fontSize: 14, outline: 'none' },
  sendBtn: { alignSelf: 'flex-end', padding: '9px 18px', borderRadius: 7, border: 'none', backgroundImage: theme.gradientAccent, color: theme.accentText, fontWeight: 700, cursor: 'pointer' },
  iconBtn: { width: 26, height: 26, borderRadius: 6, border: `1px solid ${theme.panelBorder}`, backgroundColor: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
  secondaryBtn: { padding: '7px 14px', borderRadius: 7, border: `1px solid ${theme.panelBorder}`, backgroundColor: 'transparent', color: theme.textMuted, fontWeight: 600, cursor: 'pointer' },
  primaryBtn: { padding: '7px 16px', borderRadius: 7, border: 'none', backgroundImage: theme.gradientAccent, color: theme.accentText, fontWeight: 700, cursor: 'pointer' },
};
