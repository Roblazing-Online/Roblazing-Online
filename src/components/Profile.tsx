import React, { useEffect, useRef, useState } from 'react';
import { theme } from '../theme';
import type { SessionUser } from '../types';
import { updateAvatar, updateDisplayName, changeUsername, changePassword, isUsernameAvailable, DEV_USERNAME, getProfile } from '../lib/auth';
import { RankBadge } from './Badges';
import { CameraIcon, CheckIcon } from './icons';

interface Props {
  user: SessionUser;
  onUpdated: (user: SessionUser) => void;
  onBack: () => void;
}

export const Profile: React.FC<Props> = ({ user, onUpdated, onBack }) => {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [username, setUsername] = useState(user.username);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl);
  const [joinedAt, setJoinedAt] = useState<string | null>(null);
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'same'>('same');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const isDev = user.username === DEV_USERNAME;

  useEffect(() => {
    getProfile(user.id).then((p) => setJoinedAt(p?.createdAt ?? null));
  }, [user.id]);

  useEffect(() => {
    if (isDev) return;
    const key = username.trim().toLowerCase();
    if (key === user.username) {
      setUsernameStatus('same');
      return;
    }
    if (key.length < 3) {
      setUsernameStatus('idle');
      return;
    }
    setUsernameStatus('checking');
    const handle = setTimeout(() => {
      isUsernameAvailable(key)
        .then((a) => setUsernameStatus(a ? 'available' : 'taken'))
        .catch(() => setUsernameStatus('idle'));
    }, 400);
    return () => clearTimeout(handle);
  }, [username, user.username, isDev]);

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    const res = await updateAvatar(user.id, file);
    if (res.ok) {
      setAvatarUrl(res.url);
      onUpdated({ ...user, avatarUrl: res.url });
      setSuccess('Аватар обновлён.');
    } else {
      setError(res.error);
    }
    setBusy(false);
  };

  const handleSave = async () => {
    setError('');
    setSuccess('');
    if (usernameStatus === 'taken') {
      setError('Этот никнейм уже занят.');
      return;
    }
    setBusy(true);
    let nextUsername = user.username;
    if (!isDev && username.trim().toLowerCase() !== user.username) {
      const res = await changeUsername(user.username, username);
      if (!res.ok) {
        setError(res.error);
        setBusy(false);
        return;
      }
      nextUsername = res.username;
    }
    if (displayName.trim() !== user.displayName) {
      const res = await updateDisplayName(user.id, displayName);
      if (!res.ok) {
        setError(res.error);
        setBusy(false);
        return;
      }
    }
    onUpdated({ ...user, username: nextUsername, displayName: displayName.trim() });
    setSuccess('Профиль обновлён.');
    setBusy(false);
  };

  const handlePassword = async () => {
    setPwError('');
    setPwSuccess('');
    if (newPassword !== newPasswordConfirm) {
      setPwError('Пароли не совпадают.');
      return;
    }
    const res = await changePassword(user.username, currentPassword, newPassword);
    if (res.ok) {
      setPwSuccess('Пароль обновлён.');
      setCurrentPassword('');
      setNewPassword('');
      setNewPasswordConfirm('');
    } else {
      setPwError(res.error);
    }
  };

  return (
    <div style={styles.page}>
      <button type="button" style={styles.back} onClick={onBack}>
        ← На форум
      </button>
      <h1 style={{ margin: '0 0 18px', fontSize: 22, color: theme.text }}>Профиль</h1>

      <div style={styles.card}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <button type="button" style={styles.avatarBtn} onClick={() => fileRef.current?.click()}>
            {avatarUrl ? (
              <img src={avatarUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span style={styles.avatarFallback}>{displayName.slice(0, 1).toUpperCase()}</span>
            )}
            <span style={styles.avatarOverlay}>
              <CameraIcon size={18} color="#fff" />
            </span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarFile} />
          {joinedAt && <RankBadge createdAt={joinedAt} role={user.role} />}
        </div>

        <Field label="Отображаемое имя">
          <input style={styles.input} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        </Field>
        <Field label="Никнейм (для входа)">
          <input style={styles.input} value={username} onChange={(e) => setUsername(e.target.value)} disabled={isDev} />
          {isDev && <span style={styles.hint}>Никнейм разработчика изменить нельзя.</span>}
          {!isDev && usernameStatus === 'checking' && <span style={styles.hint}>Проверка…</span>}
          {!isDev && usernameStatus === 'available' && (
            <span style={{ ...styles.hint, color: theme.success, display: 'flex', gap: 4, alignItems: 'center' }}>
              <CheckIcon size={12} /> Свободен
            </span>
          )}
          {!isDev && usernameStatus === 'taken' && <span style={{ ...styles.hint, color: theme.danger }}>Занят</span>}
        </Field>
        {error && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}
        <button type="button" style={styles.primaryBtn} onClick={handleSave} disabled={busy || usernameStatus === 'taken'}>
          Сохранить
        </button>
      </div>

      <div style={styles.card}>
        <h3 style={{ margin: 0, fontSize: 15, color: theme.text }}>Сменить пароль</h3>
        <Field label="Текущий пароль">
          <input style={styles.input} type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
        </Field>
        <Field label="Новый пароль">
          <input style={styles.input} type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        </Field>
        <Field label="Повторите новый пароль">
          <input style={styles.input} type="password" value={newPasswordConfirm} onChange={(e) => setNewPasswordConfirm(e.target.value)} />
        </Field>
        {pwError && <div style={styles.error}>{pwError}</div>}
        {pwSuccess && <div style={styles.success}>{pwSuccess}</div>}
        <button type="button" style={styles.primaryBtn} onClick={handlePassword}>
          Обновить пароль
        </button>
      </div>
    </div>
  );
};

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    <span style={{ fontSize: 13, color: theme.textMuted, fontWeight: 600 }}>{label}</span>
    {children}
  </label>
);

const styles: Record<string, React.CSSProperties> = {
  page: { maxWidth: 560, margin: '0 auto', padding: '28px 20px 60px', boxSizing: 'border-box' },
  back: { background: 'none', border: 'none', color: theme.textMuted, fontSize: 13, fontWeight: 600, cursor: 'pointer', padding: 0, marginBottom: 18 },
  card: { backgroundColor: theme.panel, border: `1px solid ${theme.panelBorder}`, borderRadius: theme.radius, padding: 20, display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 16 },
  avatarBtn: { position: 'relative', width: 72, height: 72, borderRadius: 999, border: 'none', padding: 0, cursor: 'pointer', overflow: 'hidden', backgroundColor: theme.input },
  avatarFallback: { width: '100%', height: '100%', backgroundImage: theme.gradientAccent, color: theme.accentText, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 700 },
  avatarOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(8,10,18,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  input: { width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 8, border: `1px solid ${theme.panelBorder}`, backgroundColor: theme.input, color: theme.text, fontSize: 14, outline: 'none' },
  hint: { fontSize: 11.5, color: theme.textFaint },
  error: { fontSize: 13, color: theme.danger, backgroundColor: theme.dangerBg, borderRadius: 6, padding: '8px 10px' },
  success: { fontSize: 13, color: theme.success, backgroundColor: theme.successBg, borderRadius: 6, padding: '8px 10px' },
  primaryBtn: { alignSelf: 'flex-start', padding: '9px 18px', borderRadius: 8, border: 'none', backgroundImage: theme.gradientAccent, color: theme.accentText, fontWeight: 700, cursor: 'pointer' },
};
