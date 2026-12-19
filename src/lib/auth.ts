import { supabase } from '../supabaseClient';
import type { Profile, SessionUser, UserRole } from '../types';

// The developer/admin account's fixed username, matching the original app.
export const DEV_USERNAME = 'maxim_durov';

// Secret access code required (on top of the password) to use the
// developer account, and to run the password-recovery flow for it.
// This is a client-side UX gate, not real security — the real protection is
// Supabase Auth's own password + the `role` column enforced by the RLS
// policies in supabase/schema.sql. Change it if you want a different code.
const SECURITY_CODE = '67346745368788332201';

// Supabase Auth needs an email. We log in with a plain nickname, so we map
// it to a fake address on a domain nobody owns — never shown to the user,
// never emailed.
const FAKE_EMAIL_DOMAIN = 'roblazing.local';

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

function usernameToEmail(username: string): string {
  return `${normalizeUsername(username)}@${FAKE_EMAIL_DOMAIN}`;
}

function toSessionUser(profile: Profile): SessionUser {
  return {
    id: profile.id,
    username: profile.username,
    displayName: profile.displayName,
    role: profile.role,
    avatarUrl: profile.avatarUrl,
  };
}

function mapProfileRow(row: any): Profile {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    role: row.role,
    createdAt: row.created_at,
  };
}

export async function isUsernameAvailable(username: string): Promise<boolean> {
  const key = normalizeUsername(username);
  if (key.length < 3) return false;
  if (key === DEV_USERNAME) return false;
  const { data, error } = await supabase.from('profiles').select('id').eq('username', key).maybeSingle();
  if (error) return false;
  return !data;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error || !data) return null;
  return mapProfileRow(data);
}

export async function getProfileByUsername(username: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', normalizeUsername(username))
    .maybeSingle();
  if (error || !data) return null;
  return mapProfileRow(data);
}

export async function getCurrentSessionUser(): Promise<SessionUser | null> {
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return null;
  const profile = await getProfile(user.id);
  if (!profile) return null;
  return toSessionUser(profile);
}

export async function registerUser(
  usernameRaw: string,
  displayNameRaw: string,
  password: string
): Promise<{ ok: true; user: SessionUser } | { ok: false; error: string }> {
  const username = normalizeUsername(usernameRaw);
  if (username.length < 3) return { ok: false, error: 'Никнейм должен быть не короче 3 символов.' };
  if (!/^[a-z0-9_]+$/.test(username)) {
    return { ok: false, error: 'Никнейм может содержать только латинские буквы, цифры и "_".' };
  }
  if (username === DEV_USERNAME) return { ok: false, error: 'Этот никнейм зарезервирован.' };
  if (password.length < 6) return { ok: false, error: 'Пароль должен быть не короче 6 символов.' };

  const available = await isUsernameAvailable(username);
  if (!available) return { ok: false, error: 'Этот никнейм уже занят — выберите другой.' };

  const { data, error } = await supabase.auth.signUp({
    email: usernameToEmail(username),
    password,
  });
  if (error || !data.user) {
    return { ok: false, error: error?.message ?? 'Не удалось создать аккаунт. Попробуйте ещё раз.' };
  }

  const displayName = displayNameRaw.trim() || usernameRaw.trim();
  const { error: profileError } = await supabase.from('profiles').insert({
    id: data.user.id,
    username,
    display_name: displayName,
    role: 'user',
  });
  if (profileError) {
    return { ok: false, error: 'Аккаунт создан, но профиль — нет. Обратитесь к администратору.' };
  }

  return {
    ok: true,
    user: { id: data.user.id, username, displayName, role: 'user', avatarUrl: null },
  };
}

export type LoginResult =
  | { ok: true; user: SessionUser }
  | { ok: false; error: string }
  | { needsCode: true; user: SessionUser };

export async function login(usernameRaw: string, password: string): Promise<LoginResult> {
  const username = normalizeUsername(usernameRaw);
  const { data, error } = await supabase.auth.signInWithPassword({
    email: usernameToEmail(username),
    password,
  });
  if (error || !data.user) {
    // Supabase returns the same generic "invalid credentials" message for a
    // wrong password AND a non-existent account, which already avoids
    // leaking whether a nickname exists.
    return { ok: false, error: 'Неверный никнейм или пароль.' };
  }
  const profile = await getProfile(data.user.id);
  if (!profile) {
    return { ok: false, error: 'Профиль не найден. Обратитесь к администратору.' };
  }
  const user = toSessionUser(profile);
  if (profile.role === 'admin') return { needsCode: true, user };
  return { ok: true, user };
}

export function checkSecurityCode(code: string): boolean {
  return code.trim() === SECURITY_CODE;
}

export async function logout(): Promise<void> {
  await supabase.auth.signOut();
}

export async function changePassword(
  username: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (newPassword.length < 6) return { ok: false, error: 'Новый пароль должен быть не короче 6 символов.' };
  // Re-verify the current password since Supabase's updateUser doesn't ask for it.
  const { error: reauthError } = await supabase.auth.signInWithPassword({
    email: usernameToEmail(username),
    password: currentPassword,
  });
  if (reauthError) return { ok: false, error: 'Текущий пароль указан неверно.' };
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function updateDisplayName(
  userId: string,
  displayName: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const trimmed = displayName.trim();
  if (!trimmed) return { ok: false, error: 'Отображаемое имя не может быть пустым.' };
  const { error } = await supabase.from('profiles').update({ display_name: trimmed }).eq('id', userId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function updateAvatar(userId: string, file: File): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const ext = file.name.split('.').pop() ?? 'jpg';
  const path = `${userId}/avatar.${ext}`;
  const { error: uploadError } = await supabase.storage.from('avatars').upload(path, file, {
    upsert: true,
    cacheControl: '3600',
  });
  if (uploadError) return { ok: false, error: uploadError.message };
  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  // Cache-bust so the new avatar shows immediately everywhere it's used.
  const url = `${data.publicUrl}?t=${Date.now()}`;
  const { error: profileError } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', userId);
  if (profileError) return { ok: false, error: profileError.message };
  return { ok: true, url };
}

export async function changeUsername(
  currentUsername: string,
  newUsernameRaw: string
): Promise<{ ok: true; username: string } | { ok: false; error: string }> {
  const currentKey = normalizeUsername(currentUsername);
  if (currentKey === DEV_USERNAME) {
    return { ok: false, error: 'Никнейм аккаунта разработчика изменить нельзя.' };
  }
  const newKey = normalizeUsername(newUsernameRaw);
  if (newKey.length < 3) return { ok: false, error: 'Никнейм должен быть не короче 3 символов.' };
  if (!/^[a-z0-9_]+$/.test(newKey)) {
    return { ok: false, error: 'Никнейм может содержать только латинские буквы, цифры и "_".' };
  }
  if (newKey === currentKey) return { ok: true, username: currentKey };
  if (newKey === DEV_USERNAME) return { ok: false, error: 'Этот никнейм зарезервирован.' };

  const available = await isUsernameAvailable(newKey);
  if (!available) return { ok: false, error: 'Этот никнейм уже занят — выберите другой.' };

  // Requires "Confirm email change" disabled in Supabase Auth settings,
  // otherwise this only applies after clicking a confirmation link.
  const { error: authError } = await supabase.auth.updateUser({ email: usernameToEmail(newKey) });
  if (authError) return { ok: false, error: authError.message };

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return { ok: false, error: 'Сессия истекла, войдите заново.' };

  const { error: profileError } = await supabase.from('profiles').update({ username: newKey }).eq('id', userData.user.id);
  if (profileError) return { ok: false, error: profileError.message };

  return { ok: true, username: newKey };
}

export async function listAllProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: true });
  if (error || !data) return [];
  return data.map(mapProfileRow);
}

export type UserRoleType = UserRole;
