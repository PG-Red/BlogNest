import type { Folder } from '@/types';

export function flattenFolders(
  sourceFolders: Folder[],
  expandedState: Set<string>
): { folder: Folder; level: number; hasChildren: boolean }[] {
  const result: { folder: Folder; level: number; hasChildren: boolean }[] = [];
  const allFolder = sourceFolders.find(f => f.id === 'f_all');
  if (allFolder) result.push({ folder: allFolder, level: 0, hasChildren: false });

  const recursivelyAdd = (parentId: string | undefined, level: number) => {
    const children = sourceFolders.filter(f =>
      parentId ? f.parentId === parentId : (!f.parentId && f.id !== 'f_all')
    );
    children.forEach(c => {
      const hasChildren = sourceFolders.some(f => f.parentId === c.id);
      result.push({ folder: c, level, hasChildren });
      if (expandedState.has(c.id)) {
        recursivelyAdd(c.id, level + 1);
      }
    });
  };

  recursivelyAdd(undefined, 0);
  return result;
}

export function toggleExpandState(
  expandedFolders: Set<string>,
  folderId: string,
  hasChildren: boolean
): Set<string> {
  if (!hasChildren) return expandedFolders;
  const next = new Set(expandedFolders);
  if (next.has(folderId)) next.delete(folderId);
  else next.add(folderId);
  return next;
}
