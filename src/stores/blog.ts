import { defineStore } from 'pinia';
import type { Blog, Folder } from '@/types';
import { mockBlogs, mockFolders } from '@/data/mock';
import { getUniqueBlogOrFolderName } from '@/utils/nameUniqueness';

export const useBlogStore = defineStore('blog', {
  state: () => ({
    blogs: mockBlogs as Blog[],
    folders: mockFolders as Folder[],
    activeBlogId: '1' as string | null,
    openBlogIds: ['1'] as string[],
    isSidebarOpen: true,
    isRightSidebarOpen: true,
  }),

  actions: {
    toggleSidebar() {
      this.isSidebarOpen = !this.isSidebarOpen;
    },

    toggleRightSidebar() {
      this.isRightSidebarOpen = !this.isRightSidebarOpen;
    },

    // Blog actions
    addBlog(blog: Blog) {
      const uniqueTitle = getUniqueBlogOrFolderName(blog.title, this.blogs, this.folders);
      const resolvedBlog = { ...blog, title: uniqueTitle };
      this.blogs = [resolvedBlog, ...this.blogs];
      this.openBlogIds = [...this.openBlogIds.filter(id => id !== resolvedBlog.id), resolvedBlog.id];
      this.activeBlogId = resolvedBlog.id;
    },

    updateBlog(id: string, partial: Partial<Blog>) {
      let updatedTitle = partial.title;
      if (updatedTitle !== undefined) {
        updatedTitle = getUniqueBlogOrFolderName(updatedTitle, this.blogs, this.folders, id);
      }
      this.blogs = this.blogs.map(b =>
        b.id === id
          ? { ...b, ...partial, ...(updatedTitle !== undefined ? { title: updatedTitle } : {}) }
          : b
      );
    },

    deleteBlog(id: string) {
      const nextBlogs = this.blogs.filter(b => b.id !== id);
      const nextOpen = (this.openBlogIds || []).filter(oid => oid !== id);
      let nextActive = this.activeBlogId;
      if (this.activeBlogId === id) {
        nextActive = nextOpen.length > 0 ? nextOpen[nextOpen.length - 1] : (nextBlogs[0]?.id || null);
      }
      this.blogs = nextBlogs;
      this.openBlogIds = nextOpen.length > 0 ? nextOpen : (nextBlogs[0] ? [nextBlogs[0].id] : []);
      this.activeBlogId = nextActive;
    },

    setActiveBlogId(id: string | null) {
      if (!id) {
        this.activeBlogId = null;
        return;
      }
      const open = this.openBlogIds || [];
      if (open.includes(id)) {
        this.activeBlogId = id;
      } else {
        this.openBlogIds = [...open, id];
        this.activeBlogId = id;
      }
    },

    setOpenBlogIds(ids: string[]) {
      this.openBlogIds = ids;
    },

    closeBlogTab(id: string) {
      const nextOpen = (this.openBlogIds || []).filter(oid => oid !== id);
      let nextActive = this.activeBlogId;
      if (this.activeBlogId === id) {
        if (nextOpen.length > 0) {
          const index = this.openBlogIds.indexOf(id);
          const newIndex = Math.max(0, index - 1);
          nextActive = nextOpen[newIndex] || nextOpen[0];
        } else {
          nextActive = null;
        }
      }
      this.openBlogIds = nextOpen;
      this.activeBlogId = nextActive;
    },

    // Folder actions
    addFolder(folder: Folder) {
      const uniqueName = getUniqueBlogOrFolderName(folder.name, this.blogs, this.folders);
      const resolvedFolder = { ...folder, name: uniqueName };
      this.folders = [...this.folders, resolvedFolder];
    },

    updateFolder(id: string, partial: Partial<Folder>) {
      let updatedName = partial.name;
      if (updatedName !== undefined) {
        updatedName = getUniqueBlogOrFolderName(updatedName, this.blogs, this.folders, id);
      }
      this.folders = this.folders.map(f =>
        f.id === id
          ? { ...f, ...partial, ...(updatedName !== undefined ? { name: updatedName } : {}) }
          : f
      );
    },

    deleteFolder(id: string) {
      this.folders = this.folders.filter(f => f.id !== id);
    },
  },

  persist: {
    key: 'blognest-blog-v4',
    pick: ['blogs', 'folders', 'activeBlogId', 'openBlogIds', 'isSidebarOpen', 'isRightSidebarOpen'],
  },
});
