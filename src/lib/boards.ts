import { supabase } from '../supabaseClient';
import type { BoardRecord } from '../types';

function mapBoardRow(row: any): BoardRecord {
  return {
    id: row.id,
    section: row.section,
    title: row.title,
    description: row.description,
    icon: row.icon,
    color: row.color,
    allowUserTopics: row.allow_user_topics,
    topicCount: row.topic_count,
    postCount: row.post_count,
    createdAt: row.created_at,
  };
}

export async function listBoards(): Promise<BoardRecord[]> {
  const { data, error } = await supabase.from('boards').select('*').order('created_at', { ascending: true });
  if (error || !data) return [];
  return data.map(mapBoardRow);
}

export async function getBoard(boardId: string): Promise<BoardRecord | null> {
  const { data, error } = await supabase.from('boards').select('*').eq('id', boardId).maybeSingle();
  if (error || !data) return null;
  return mapBoardRow(data);
}

export async function createBoard(
  section: string,
  title: string,
  description: string,
  icon: string,
  color: string,
  allowUserTopics: boolean
): Promise<{ ok: true; board: BoardRecord } | { ok: false; error: string }> {
  const { data, error } = await supabase
    .from('boards')
    .insert({
      section: section.trim() || 'Общее',
      title: title.trim(),
      description: description.trim(),
      icon,
      color,
      allow_user_topics: allowUserTopics,
    })
    .select()
    .single();
  if (error || !data) return { ok: false, error: error?.message ?? 'Не удалось создать раздел.' };
  return { ok: true, board: mapBoardRow(data) };
}

export async function deleteBoard(boardId: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const { error } = await supabase.from('boards').delete().eq('id', boardId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
