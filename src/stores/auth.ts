import { defineStore } from 'pinia';
import type { UserInfo } from '@/types';
import { mockUsers } from '@/data/mock';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    isLoggedIn: false,
    currentUser: null as (UserInfo & { username: string }) | null,
    users: mockUsers as Array<UserInfo & { username: string; passwordHash: string }>,
    userInfo: {
      nickname: 'Admin JD',
      bio: 'Keep recording, keep thinking.',
      avatarUrl: ''
    } as UserInfo,
  }),

  actions: {
    login(username: string, password: string): boolean {
      const user = this.users.find(u => u.username === username && u.passwordHash === password);
      if (user) {
        this.isLoggedIn = true;
        this.currentUser = {
          username: user.username,
          nickname: user.nickname,
          bio: user.bio,
          avatarUrl: user.avatarUrl
        };
        this.userInfo = {
          nickname: user.nickname,
          bio: user.bio,
          avatarUrl: user.avatarUrl
        };
        return true;
      }
      return false;
    },

    register(username: string, password: string, nickname: string): boolean {
      const userExists = this.users.some(u => u.username === username);
      if (userExists) {
        return false;
      }
      const newUser = {
        username,
        passwordHash: password,
        nickname: nickname || username,
        bio: 'Keep recording, keep thinking.',
        avatarUrl: ''
      };
      this.users = [...this.users, newUser];
      return true;
    },

    logout() {
      this.isLoggedIn = false;
      this.currentUser = null;
    },

    updateUserInfo(partial: Partial<UserInfo>) {
      const updatedUserInfo = { ...this.userInfo, ...partial };
      const updatedUsers = this.users.map(u =>
        this.currentUser && u.username === this.currentUser.username
          ? { ...u, ...partial }
          : u
      );
      const updatedCurrentUser = this.currentUser
        ? { ...this.currentUser, ...partial }
        : null;
      this.userInfo = updatedUserInfo;
      this.users = updatedUsers;
      this.currentUser = updatedCurrentUser;
    },
  },

  persist: {
    key: 'blognest-auth-v4',
    pick: ['isLoggedIn', 'currentUser', 'users', 'userInfo'],
  },
});
