export type UserRole = 'admin' | 'user';

export interface Profile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  role: UserRole;
  createdAt: string;
}

export interface SessionUser {
  id: string;
  username: string;
  displayName: string;
  role: UserRole;
  avatarUrl: string | null;
}

export interface BoardRecord {
  id: string;
  section: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  allowUserTopics: boolean;
  topicCount: number;
  postCount: number;
  createdAt: string;
}

export interface TopicRecord {
  id: string;
  boardId: string;
  title: string;
  createdBy: string; // profile id
  createdByName: string;
  createdByRole: UserRole;
  postCount: number;
  pinned: boolean;
  editedAt: string | null;
  lastActivityAt: string;
  createdAt: string;
}

export interface PostRecord {
  id: string;
  topicId: string;
  boardId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  content: string;
  editedAt: string | null;
  createdAt: string;
}
