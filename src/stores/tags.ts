import { defineStore } from 'pinia';
import type { TagInfo, Folder } from '@/types';
import { mockTags, mockTagFolders } from '@/data/mock';
import { getUniqueTagFolderName } from '@/utils/nameUniqueness';

export const useTagStore = defineStore('tags', {
  state: () => ({
    tags: mockTags as TagInfo[],
    tagFolders: mockTagFolders as Folder[],
  }),

  actions: {
    // Tag actions
    addTag(tag: TagInfo) {
      this.tags = [...this.tags, tag];
    },

    updateTag(id: string, partial: Partial<TagInfo>) {
      this.tags = this.tags.map(t => (t.id === id ? { ...t, ...partial } : t));
    },

    deleteTag(id: string) {
      this.tags = this.tags.filter(t => t.id !== id);
    },

    // Tag folder actions
    addTagFolder(folder: Folder) {
      const uniqueName = getUniqueTagFolderName(folder.name, this.tagFolders);
      const resolvedFolder = { ...folder, name: uniqueName };
      this.tagFolders = [...this.tagFolders, resolvedFolder];
    },

    updateTagFolder(id: string, partial: Partial<Folder>) {
      let updatedName = partial.name;
      if (updatedName !== undefined) {
        updatedName = getUniqueTagFolderName(updatedName, this.tagFolders, id);
      }
      this.tagFolders = this.tagFolders.map(f =>
        f.id === id
          ? { ...f, ...partial, ...(updatedName !== undefined ? { name: updatedName } : {}) }
          : f
      );
    },

    deleteTagFolder(id: string) {
      this.tagFolders = this.tagFolders.filter(f => f.id !== id);
    },
  },

  persist: {
    key: 'blognest-tags-v4',
    pick: ['tags', 'tagFolders'],
  },
});
