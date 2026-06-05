<template>
  <aside class="w-20 lg:w-24 flex flex-col items-center py-8 border-r border-[#27272a] bg-[#18181b] z-10 shrink-0">
    <!-- Logo Placeholder -->
    <div class="mb-12 cursor-pointer">
      <Hexagon class="w-10 h-10 text-[#fafafa] fill-[#fafafa]" />
    </div>

    <nav class="flex flex-col gap-6 flex-1">
      <RouterLink
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="p-3 rounded-xl transition-all duration-200 flex items-center justify-center group relative"
        :class="isActive(item.path) ? 'bg-[#27272a] text-white' : 'text-[#a1a1aa] hover:bg-[#1c1c1f] hover:text-white'"
        :title="item.label"
      >
        <component :is="item.icon" class="w-6 h-6 stroke-[1.5]" />
      </RouterLink>
    </nav>

    <div class="mt-auto flex flex-col items-center gap-6">
      <button
        @click="store.toggleSidebar()"
        class="p-3 text-[#a1a1aa] hover:text-white transition-colors rounded-xl hover:bg-[#1c1c1f]"
        :title="store.isSidebarOpen ? '收起侧边栏' : '展开侧边栏'"
      >
        <PanelLeftClose v-if="store.isSidebarOpen" class="w-6 h-6 stroke-[1.5]" />
        <PanelLeft v-else class="w-6 h-6 stroke-[1.5]" />
      </button>
      <button
        @click="showLogoutConfirm = true"
        class="p-3 text-[#a1a1aa] hover:text-white transition-colors rounded-xl hover:bg-[#1c1c1f]"
        title="退出登录"
        id="logout-btn"
      >
        <LogOut class="w-6 h-6 stroke-[1.5]" />
      </button>
      <div class="w-10 h-10 rounded-full border border-[#3f3f46] overflow-hidden cursor-pointer shadow-sm bg-[#27272a] flex items-center justify-center text-xs font-bold text-[#fafafa]">
        <img v-if="authStore.userInfo.avatarUrl" :src="authStore.userInfo.avatarUrl" alt="Avatar" class="w-full h-full object-cover" />
        <template v-else>
          {{ authStore.userInfo.nickname ? authStore.userInfo.nickname.substring(0, 2).toUpperCase() : 'U' }}
        </template>
      </div>
    </div>

    <!-- Logout Confirmation Dialog -->
    <Teleport to="body">
      <div
        v-if="showLogoutConfirm"
        class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999]"
        @click="showLogoutConfirm = false"
      >
        <div
          class="bg-[#121214] border border-[#27272a] rounded-lg shadow-2xl p-6 w-full max-w-sm"
          @click.stop
          id="logout-confirm-dialog"
        >
          <h3 class="text-lg font-semibold text-[#fafafa] mb-2">退出登录</h3>
          <p class="text-sm text-[#a1a1aa] mb-6">
            您确定要退出当前账号吗？
          </p>
          <div class="flex justify-end gap-3">
            <button
              @click="showLogoutConfirm = false"
              class="px-4 py-2 text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors cursor-pointer"
              id="logout-confirm-cancel"
            >
              取消
            </button>
            <button
              @click="handleLogout"
              class="px-4 py-2 text-sm bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 rounded-md transition-colors font-medium cursor-pointer"
              id="logout-confirm-submit"
            >
              确定
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </aside>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import {
  FileText,
  FolderOpen,
  LayoutGrid,
  User,
  LogOut,
  Hexagon,
  Tag,
  PanelLeftClose,
  PanelLeft
} from 'lucide-vue-next';
import { useBlogStore } from '@/stores/blog';
import { useAuthStore } from '@/stores/auth';

const store = useBlogStore();
const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const showLogoutConfirm = ref(false);

const navItems = [
  { icon: FileText, label: 'BlogNest', path: '/' },
  { icon: Tag, label: '标签', path: '/tags' },
  { icon: LayoutGrid, label: '管理', path: '/manage' },
  { icon: User, label: '个人中心', path: '/profile' },
];

function isActive(path: string): boolean {
  if (path === '/') {
    return route.path === '/';
  }
  return route.path.startsWith(path);
}

function handleLogout() {
  authStore.logout();
  router.push('/login');
  showLogoutConfirm.value = false;
}
</script>
