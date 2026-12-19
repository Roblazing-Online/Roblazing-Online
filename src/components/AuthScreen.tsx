import React, { useEffect, useState } from 'react';
import { theme } from '../theme';
import type { SessionUser } from '../types';
import { login, registerUser, isUsernameAvailable, checkSecurityCode, DEV_USERNAME } from '../lib/auth';
import { CheckIcon, RoblazingMarkIcon } from './icons';

interface Props {
  onLoggedIn: (user: SessionUser) => void;
}

type Mode = 'login' | 'register' | 'dev-code';

export const AuthScreen: React.FC<Props> = ({ onLoggedIn }) => {
  const [mode, setMode] = useState<Mode>('login');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [code, setCode] = useState('');
  const [pendingUser, setPendingUser] = useState<SessionUser | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');

  useEffect(() => {
    if (mode !== 'register') return;
    const key = username.trim();
    if (key.length < 3) {
      setUsernameStatus('idle');
      return;
    }
    setUsernameStatus('checking');
    const handle = setTimeout(() => {
      isUsernameAvailable(key)
        .then((available) => setUsernameStatus(available ? 'available' : 'taken'))
        .catch(() => setUsernameStatus('idle'));
    }, 400);
    return () => clearTimeout(handle);
  }, [username, mode]);

  const handleLogin = async () => {
    setError('');
    if (!username.trim() || !password) {
      setError('Заполните никнейм и пароль.');
      return;
    }
    setBusy(true);
    try {
      const result = await login(username, password);
      if ('needsCode' in result) {
        setPendingUser(result.user);
        setMode('dev-code');
      } else if (result.ok) {
        onLoggedIn(result.user);
      } else {
        setError(result.error);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async () => {
    setError('');
    if (!username.trim() || !password) {
      setError('Заполните никнейм и пароль.');
      return;
    }
    if (usernameStatus === 'taken') {
      setError('Этот никнейм уже занят.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Пароли не совпадают.');
      return;
    }
    setBusy(true);
    try {
      const result = await registerUser(username, displayName, password);
      if (result.ok) onLoggedIn(result.user);
      else setError(result.error);
    } finally {
      setBusy(false);
    }
  };

  const handleDevCode = () => {
    setError('');
    if (!checkSecurityCode(code)) {
      setError('Неверный код доступа.');
      return;
    }
    if (pendingUser) onLoggedIn(pendingUser);
  };

  return (
    <div style={styles.page}>
      <div style={styles.brand}>
        <RoblazingMarkIcon size={40} />
        <div>
          <div style={styles.brandTop}>ROBLAZING</div>
          <div style={styles.brandBottom}>ONLINE</div>
        </div>
      </div>

      <div style={styles.card}>
        {mode !== 'dev-code' && (
          <div style={styles.tabs}>
            <button
              type="button"
              style={{ ...styles.tab, ...(mode === 'login' ? styles.tabActive : {}) }}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Вход
            </button>
            <button
              type="button"
              style={{ ...styles.tab, ...(mode === 'register' ? styles.tabActive : {}) }}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Регистрация
            </button>
          </div>
        )}

        {mode === 'login' && (
          <div style={styles.form}>
            <Field label="Никнейм">
              <input style={styles.input} value={username} onChange={(e) => setUsername(e.target.value)} autoFocus />
            </Field>
            <Field label="Пароль">
              <input
                style={styles.input}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              />
            </Field>
            {error && <div style={styles.error}>{error}</div>}
            <button type="button" style={styles.primary} onClick={handleLogin} disabled={busy}>
              {busy ? 'Проверка…' : 'Войти'}
            </button>
          </div>
        )}

        {mode === 'register' && (
          <div style={styles.form}>
            <Field label="Никнейм (латиница, цифры, _)">
              <input style={styles.input} value={username} onChange={(e) => setUsername(e.target.value)} autoFocus />
              {usernameStatus === 'checking' && <span style={styles.hint}>Проверка…</span>}
              {usernameStatus === 'available' && (
                <span style={{ ...styles.hint, color: theme.success, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <CheckIcon size={12} /> Свободен
                </span>
              )}
              {usernameStatus === 'taken' && <span style={{ ...styles.hint, color: theme.danger }}>Уже занят</span>}
            </Field>
            <Field label="Отображаемое имя (необязательно)">
              <input style={styles.input} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            </Field>
            <Field label="Пароль">
              <input style={styles.input} type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </Field>
            <Field label="Повторите пароль">
              <input
                style={styles.input}
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleRegister()}
              />
            </Field>
            {error && <div style={styles.error}>{error}</div>}
            <button type="button" style={styles.primary} onClick={handleRegister} disabled={busy || usernameStatus === 'taken'}>
              {busy ? 'Создание…' : 'Зарегистрироваться'}
            </button>
          </div>
        )}

        {mode === 'dev-code' && (
          <div style={styles.form}>
            <p style={styles.hintP}>
              Вход в аккаунт разработчика ({DEV_USERNAME}) требует секретный код доступа.
            </p>
            <Field label="Код доступа">
              <input
                style={styles.input}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleDevCode()}
              />
            </Field>
            {error && <div style={styles.error}>{error}</div>}
            <button type="button" style={styles.primary} onClick={handleDevCode}>
              Подтвердить
            </button>
            <button type="button" style={styles.linkBtn} onClick={() => setMode('login')}>
              Назад
            </button>
          </div>
        )}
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
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
    padding: 24,
    backgroundColor: theme.bg,
    fontFamily: theme.fontFamily,
  },
  brand: { display: 'flex', alignItems: 'center', gap: 10 },
  brandTop: { color: theme.text, fontWeight: 800, fontSize: 18, letterSpacing: 0.5 },
  brandBottom: { color: theme.accent, fontWeight: 800, fontSize: 12, letterSpacing: 1.5 },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: theme.panel,
    border: `1px solid ${theme.panelBorder}`,
    borderRadius: theme.radius,
    padding: 24,
    boxSizing: 'border-box',
  },
  tabs: { display: 'flex', gap: 4, backgroundColor: theme.input, borderRadius: 8, padding: 4, marginBottom: 20 },
  tab: {
    flex: 1,
    padding: '9px 0',
    borderRadius: 6,
    border: 'none',
    backgroundColor: 'transparent',
    color: theme.textMuted,
    fontWeight: 600,
    cursor: 'pointer',
  },
  tabActive: { backgroundImage: theme.gradientAccent, color: theme.accentText },
  form: { display: 'flex', flexDirection: 'column', gap: 14 },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '10px 12px',
    borderRadius: 8,
    border: `1px solid ${theme.panelBorder}`,
    backgroundColor: theme.input,
    color: theme.text,
    fontSize: 14,
    outline: 'none',
  },
  hint: { fontSize: 11.5, color: theme.textFaint },
  hintP: { fontSize: 13, color: theme.textMuted, margin: 0 },
  error: { fontSize: 13, color: theme.danger, backgroundColor: theme.dangerBg, borderRadius: 6, padding: '8px 10px' },
  primary: {
    padding: '11px 0',
    borderRadius: 8,
    border: 'none',
    backgroundImage: theme.gradientAccent,
    color: theme.accentText,
    fontWeight: 700,
    cursor: 'pointer',
  },
  linkBtn: { background: 'none', border: 'none', color: theme.textMuted, fontSize: 12.5, cursor: 'pointer', textAlign: 'center' },
};
