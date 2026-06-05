export interface Folder {
  id: string;
  name: string;
  parentId?: string;
  order?: number;
}

export interface TagInfo {
  id: string;
  title: string;
  content: string;
  type: 'markdown' | 'code' | 'text' | 'image';
  width: string; // e.g., 'col-span-1'
  folderId?: string;
}

export interface Blog {
  id: string;
  title: string;
  date: string;
  folderId: string;
  content: string;
  status: 'Draft' | 'Published';
}

export interface UserInfo {
  nickname: string;
  bio: string;
  avatarUrl: string;
}

export interface OutlineNode {
  id: string;
  level: number;
  title: string;
  children: OutlineNode[];
}
