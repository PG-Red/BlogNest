import type { Blog, Folder } from '@/types';

function getUniqueName(
  proposedName: string,
  existingNames: string[],
  excludeId?: string
): string {
  // For getUniqueBlogOrFolderName, we pass in pre-filtered names
  const trimmed = proposedName.trim();
  const lowerExisting = existingNames.map(n => n.trim().toLowerCase());

  if (!lowerExisting.includes(trimmed.toLowerCase())) {
    return trimmed;
  }

  const match = trimmed.match(/^(.*?)\((\d+)\)$/);
  let base = trimmed;
  let startNum = 1;

  if (match) {
    base = match[1];
    startNum = parseInt(match[2], 10);
  }

  let num = startNum;
  let candidate = `${base}(${num})`;

  while (lowerExisting.includes(candidate.toLowerCase())) {
    num++;
    candidate = `${base}(${num})`;
  }

  return candidate;
}

export function getUniqueBlogOrFolderName(
  proposedName: string,
  blogs: Blog[],
  folders: Folder[],
  excludeId?: string
): string {
  const existingNames: string[] = [];

  blogs.forEach(b => {
    if (b.id !== excludeId) {
      existingNames.push(b.title);
    }
  });

  folders.forEach(f => {
    if (f.id !== excludeId && f.id !== 'f_all') {
      existingNames.push(f.name);
    }
  });

  return getUniqueName(proposedName, existingNames, excludeId);
}

export function getUniqueTagFolderName(
  proposedName: string,
  tagFolders: Folder[],
  excludeId?: string
): string {
  const existingNames: string[] = [];
  tagFolders.forEach(tf => {
    if (tf.id !== excludeId && tf.id !== 'f_all') {
      existingNames.push(tf.name);
    }
  });

  return getUniqueName(proposedName, existingNames, excludeId);
}
