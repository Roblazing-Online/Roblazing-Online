import { supabase } from '../supabaseClient';
import type { PostRecord, TopicRecord } from '../types';

async function profilesById(ids: string[]): Promise<Map<string, { username: string; displayName: string; role: 'admin' | 'user' }>> {
  const unique = Array.from(new Set(ids));
  const map = new Map<string, { username: string; displayName: string; role: 'admin' | 'user' }>();
  if (unique.length === 0) return map;
  const { data, error } = await supabase.from('profiles').select('id, username, display_name, role').in('id', unique);
  if (error || !data) return map;
  for (const row of data) {
    map.set(row.id, { username: row.username, displayName: row.display_name, role: row.role });
  }
  return map;
}

export async function listTopicsInBoard(boardId: string): Promise<TopicRecord[]> {
  const { data, error } = await supabase
    .from('topics')
    .select('*')
    .eq('board_id', boardId)
    .order('pinned', { ascending: false })
    .order('last_activity_at', { ascending: false });
  if (error || !data) return [];
  const authors = await profilesById(data.map((row) => row.created_by));
  return data.map((row) => {
    const author = authors.get(row.created_by);
    return {
      id: row.id,
      boardId: row.board_id,
      title: row.title,
      createdBy: row.created_by,
      createdByName: author?.displayName ?? 'Игрок',
      createdByRole: author?.role ?? 'user',
      postCount: row.post_count,
      pinned: row.pinned,
      editedAt: row.edited_at,
      lastActivityAt: row.last_activity_at,
      createdAt: row.created_at,
    };
  });
}

export async function getTopic(topicId: string): Promise<TopicRecord | null> {
  const { data, error } = await supabase.from('topics').select('*').eq('id', topicId).maybeSingle();
  if (error || !data) return null;
  const authors = await profilesById([data.created_by]);
  const author = authors.get(data.created_by);
  return {
    id: data.id,
    boardId: data.board_id,
    title: data.title,
    createdBy: data.created_by,
    createdByName: author?.displayName ?? 'Игрок',
    createdByRole: author?.role ?? 'user',
    postCount: data.post_count,
    pinned: data.pinned,
    editedAt: data.edited_at,
    lastActivityAt: data.last_activity_at,
    createdAt: data.created_at,
  };
}

export async function createTopic(
  boardId: string,
  title: string,
  userId: string
): Promise<{ ok: true; topicId: string } | { ok: false; error: string }> {
  const { data, error } = await supabase
    .from('topics')
    .insert({ board_id: boardId, title: title.trim(), created_by: userId })
    .select('id')
    .single();
  if (error || !data) return { ok: false, error: error?.message ?? 'Не удалось создать тему.' };
  return { ok: true, topicId: data.id };
}

export async function editTopicTitle(topicId: string, newTitle: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const { error } = await supabase
    .from('topics')
    .update({ title: newTitle.trim(), edited_at: new Date().toISOString() })
    .eq('id', topicId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function setTopicPinned(topicId: string, pinned: boolean): Promise<{ ok: true } | { ok: false; error: string }> {
  const { error } = await supabase.from('topics').update({ pinned }).eq('id', topicId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function deleteTopic(topicId: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const { error } = await supabase.from('topics').delete().eq('id', topicId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function listPosts(topicId: string): Promise<PostRecord[]> {
  const { data, error } = await supabase.from('posts').select('*').eq('topic_id', topicId).order('created_at', { ascending: true });
  if (error || !data) return [];
  const authors = await profilesById(data.map((row) => row.author_id));
  return data.map((row) => {
    const author = authors.get(row.author_id);
    return {
      id: row.id,
      topicId: row.topic_id,
      boardId: row.board_id,
      authorId: row.author_id,
      authorName: author?.displayName ?? 'Игрок',
      authorRole: author?.role ?? 'user',
      content: row.content,
      editedAt: row.edited_at,
      createdAt: row.created_at,
    };
  });
}

export async function createPost(
  boardId: string,
  topicId: string,
  userId: string,
  content: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { error } = await supabase
    .from('posts')
    .insert({ board_id: boardId, topic_id: topicId, author_id: userId, content: content.trim() });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function editPost(postId: string, newContent: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const { error } = await supabase
    .from('posts')
    .update({ content: newContent.trim(), edited_at: new Date().toISOString() })
    .eq('id', postId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function deletePost(postId: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const { error } = await supabase.from('posts').delete().eq('id', postId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
