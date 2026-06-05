<template>
  <div class="flex h-full w-full bg-[#09090b]">
    <!-- Category Sidebar -->
    <div
      class="flex flex-col border-r border-[#27272a] h-full bg-[#121214] shrink-0 relative transition-all duration-300"
      :class="store.isSidebarOpen ? 'w-[338px] pl-8 pr-6 pb-6 pt-6 opacity-100 z-20' : 'w-0 p-0 opacity-0 border-r-0 overflow-hidden'"
    >
      <div class="flex items-center justify-between mb-8">
        <div class="flex items-center gap-4">
          <div class="h-8 w-8 bg-[#27272a] text-[#fafafa] rounded-md items-center justify-center flex">
            <Settings class="w-4 h-4" />
          </div>
          <h1 class="text-xl font-bold tracking-tighter text-[#fafafa] font-display">管理</h1>
        </div>

        <div class="relative">
          <button
            class="h-8 w-8 rounded-md flex items-center justify-center transition-all border"
            :class="isBulkMode ? 'bg-[#3f3f46] text-[#fafafa] border-[#3f3f46]' : 'bg-[#1c1c1f] text-[#71717a] hover:bg-[#27272a] hover:text-[#fafafa] border-[#27272a]'"
            title="批量操作"
            @click="toggleBulkMode"
          >
            <CheckSquare class="w-4 h-4" />
          </button>
        </div>
      </div>

      <div :class="['space-y-1 mb-8 flex-1 overflow-y-auto pr-2', isBulkMode ? 'pb-48' : '']">
        <div v-for="{ folder: f, level, hasChildren } in visibleFolders" :key="f.id">
          <div class="flex items-center w-full relative">
            <button
              @click.stop="toggleExpand(f, hasChildren)"
              class="absolute z-10 w-6 h-6 flex items-center justify-center rounded hover:bg-white/10 transition-colors text-[#a1a1aa] hover:text-[#fafafa]"
              :class="[hasChildren ? 'opacity-100' : 'opacity-0 pointer-events-none', isBulkMode ? 'right-8' : 'right-2']"
            >
              <ChevronDown v-if="expandedFolders.has(f.id)" class="w-3.5 h-3.5" />
              <ChevronRight v-else class="w-3.5 h-3.5" />
            </button>
            <button
              @click="handleFolderClick(f)"
              class="w-full text-left py-2 rounded-md items-center text-sm transition-all flex justify-between gap-2 overflow-hidden"
              :class="[activeFolderId === f.id ? 'bg-[#27272a] text-white' : 'text-[#a1a1aa] hover:bg-[#1c1c1f]', isBulkMode && f.id !== 'f_all' ? 'pr-16' : 'pr-8']"
              :style="{ paddingLeft: `${12 + level * 16}px` }"
            >
              <div class="flex items-center gap-2 truncate">
                <Folder :class="['w-4 h-4 shrink-0', f.id === 'f_all' ? 'text-white fill-white opacity-100' : 'opacity-70']" />
                <span class="truncate">{{ f.name }}</span>
              </div>
              <div
                v-if="isBulkMode && f.id !== 'f_all'"
                class="w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 transition-colors absolute right-2"
                :class="selectedFolderIds.includes(f.id) ? 'bg-[#fafafa] border-[#fafafa] text-[#09090b]' : 'border-[#3f3f46] text-transparent'"
              >
                <Check class="w-3 h-3" />
              </div>
            </button>
          </div>
        </div>
      </div>

      <!-- Bulk Action Bar -->
      <div v-if="isBulkMode" class="absolute bottom-0 left-0 right-0 bg-[#121214] border-t border-[#27272a] shadow-[0_-10px_40px_-5px_rgba(0,0,0,0.5)] z-40 px-4 py-4">
        <div class="flex items-center justify-between mb-3 px-1">
          <div class="text-xs text-[#a1a1aa] font-medium">已勾选 {{ selectedFolderIds.length }} 个</div>
        </div>
        <div class="flex gap-2 w-full">
          <button
            class="flex-1 text-center py-2 text-xs bg-[#27272a] text-[#fafafa] hover:bg-[#3f3f46] transition-colors rounded-md disabled:opacity-50 whitespace-nowrap"
            :disabled="selectedFolderIds.length !== 1"
            @click="startCreateFolder"
          >新建</button>
          <button
            class="flex-1 text-center py-2 text-xs bg-[#27272a] text-[#fafafa] hover:bg-[#3f3f46] transition-colors rounded-md disabled:opacity-50 whitespace-nowrap"
            :disabled="selectedFolderIds.length === 0"
            @click="startMoveFolders"
          >移动</button>
          <button
            class="flex-1 text-center py-2 text-xs border border-red-500/20 text-red-500 hover:bg-red-500/10 transition-colors rounded-md disabled:opacity-50 whitespace-nowrap"
            :disabled="selectedFolderIds.length === 0"
            @click="startDeleteFolders"
          >删除</button>
        </div>
      </div>
    </div>

    <!-- Main Management Area -->
    <div class="flex-1 flex flex-col bg-[#09090b] overflow-hidden relative p-8 h-full">
      <div class="mb-8 flex justify-between items-end border-b border-[#27272a] pb-4">
        <div>
          <h2 class="text-lg font-semibold mb-1 text-[#fafafa]">文章管理</h2>
          <p class="text-sm text-[#a1a1aa]">管理、编辑和删除已发布的博客文章和草稿。</p>
        </div>
        <div class="relative w-64">
          <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#71717a]" />
          <input
            type="text"
            placeholder="搜索文章..."
            class="w-full bg-[#1c1c1f] text-[#fafafa] text-sm rounded-md pl-9 pr-4 py-2 border border-[#27272a] focus:outline-none focus:border-[#3f3f46] transition-all"
          />
        </div>
      </div>

      <!-- Blog List Table -->
      <div class="flex-1 overflow-y-auto">
        <div class="bg-[#121214] border border-[#27272a] rounded-lg overflow-hidden">
          <table class="w-full text-left text-sm text-[#a1a1aa] border-collapse relative">
            <thead class="bg-[#1c1c1f] border-b border-[#27272a] text-xs uppercase tracking-wider text-[#71717a] sticky top-0 z-10">
              <tr>
                <th class="px-6 py-4 font-medium bg-[#1c1c1f] z-10 border-b border-[#27272a]">标题</th>
                <th class="px-6 py-4 font-medium bg-[#1c1c1f] z-10 border-b border-[#27272a]">分类</th>
                <th class="px-6 py-4 font-medium bg-[#1c1c1f] z-10 border-b border-[#27272a]">状态</th>
                <th class="px-6 py-4 font-medium bg-[#1c1c1f] z-10 border-b border-[#27272a]">日期</th>
                <th class="px-6 py-4 font-medium text-right bg-[#1c1c1f] z-10 border-b border-[#27272a]">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#27272a]">
              <tr v-for="blog in filteredBlogs" :key="blog.id" class="hover:bg-[#1c1c1f] transition-colors group">
                <td class="px-6 py-4 font-medium text-[#fafafa]">
                  <div
                    class="truncate max-w-[140px] sm:max-w-[200px] md:max-w-[280px] lg:max-w-[420px] transition-all duration-150 hover:max-w-none hover:whitespace-normal cursor-pointer select-all"
                    :title="blog.title"
                  >
                    {{ blog.title }}
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div class="flex items-center">
                    <span
                      class="text-[10px] font-mono px-2 py-1 bg-[#18181b] rounded text-[#52525b] border border-[#27272a] inline-block truncate max-w-[100px] md:max-w-[150px] transition-all duration-150 hover:max-w-none hover:whitespace-normal cursor-pointer"
                      :title="getFolderName(blog.folderId)"
                    >
                      #{{ getFolderName(blog.folderId) }}
                    </span>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span
                    class="text-[10px] px-2 py-1 flex items-center w-fit gap-1.5 rounded"
                    :class="blog.status === 'Published' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-500'"
                  >
                    <div class="w-1.5 h-1.5 rounded-full" :class="blog.status === 'Published' ? 'bg-emerald-400' : 'bg-amber-500'" />
                    {{ blog.status === 'Published' ? '已发布' : '草稿' }}
                  </span>
                </td>
                <td class="px-6 py-4 text-[10px] font-mono">{{ blog.date }}</td>
                <td class="px-6 py-4 text-right">
                  <div class="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      @click="editBlog(blog.id)"
                      class="p-1.5 text-[#a1a1aa] hover:text-[#fafafa] bg-[#27272a] rounded border border-[#3f3f46] hover:bg-[#3f3f46] transition-colors"
                      title="编辑文章"
                    >
                      <Edit3 class="w-3.5 h-3.5" />
                    </button>
                    <button
                      @click="blogToDelete = blog.id"
                      class="p-1.5 text-red-400 hover:text-red-300 bg-red-500/10 rounded border border-red-500/20 hover:bg-red-500/20 transition-colors"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Delete Folders Modal -->
    <Teleport to="body">
      <div v-if="foldersToDelete" class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999]" @click.stop>
        <div class="bg-[#121214] border border-[#27272a] rounded-lg shadow-2xl p-6 w-full max-w-sm" @click.stop>
          <h3 class="text-lg font-semibold text-[#fafafa] mb-2">删除文件夹</h3>
          <p class="text-sm text-[#a1a1aa] mb-6">
            确定要删除选中的 {{ foldersToDelete.length }} 个文件夹吗？此操作不可撤销。
          </p>
          <div class="flex justify-end gap-3">
            <button @click="foldersToDelete = null" class="px-4 py-2 text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors">取消</button>
            <button
              @click="confirmDeleteFolders"
              class="px-4 py-2 text-sm bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 rounded-md transition-colors font-medium"
            >确定删除</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Delete Blog Modal -->
    <Teleport to="body">
      <div v-if="blogToDelete" class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999]" @click.stop>
        <div class="bg-[#121214] border border-[#27272a] rounded-lg shadow-2xl p-6 w-full max-w-sm" @click.stop>
          <h3 class="text-lg font-semibold text-[#fafafa] mb-2">删除文章</h3>
          <p class="text-sm text-[#a1a1aa] mb-6">确定要删除这篇文章吗？此操作不可撤销。</p>
          <div class="flex justify-end gap-3">
            <button @click="blogToDelete = null" class="px-4 py-2 text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors">取消</button>
            <button
              @click="confirmDeleteBlog"
              class="px-4 py-2 text-sm bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 rounded-md transition-colors font-medium"
            >确定删除</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Move Folders Modal -->
    <Teleport to="body">
      <div v-if="foldersToMove" class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999]" @click.stop>
        <div class="bg-[#121214] border border-[#27272a] rounded-lg shadow-2xl p-6 w-full max-w-sm" @click.stop>
          <h3 class="text-lg font-semibold text-[#fafafa] mb-4">移动选项到...</h3>
          <div class="mb-6 max-h-48 overflow-y-auto space-y-1 pr-2">
            <button
              @click="moveFoldersTo(undefined)"
              class="w-full text-left px-3 py-2 text-sm text-[#fafafa] hover:bg-[#27272a] rounded-md transition-colors font-medium border border-transparent hover:border-[#3f3f46]"
            >
              <div class="flex items-center gap-2"><Folder class="w-4 h-4 text-white fill-white" /> All</div>
            </button>
            <button
              v-for="f in store.folders.filter(f => f.id !== 'f_all' && !foldersToMove!.includes(f.id))"
              :key="f.id"
              @click="moveFoldersTo(f.id)"
              class="w-full text-left px-3 py-2 text-sm text-[#a1a1aa] hover:bg-[#27272a] hover:text-[#fafafa] rounded-md transition-colors font-medium border border-transparent hover:border-[#3f3f46]"
            >
              <div class="flex items-center gap-2 truncate"><Folder class="w-4 h-4 opacity-70 shrink-0" /> <span class="truncate">{{ f.name }}</span></div>
            </button>
          </div>
          <div class="flex justify-end gap-3">
            <button @click="foldersToMove = null" class="px-4 py-2 text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors">取消</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Create Folder Modal -->
    <Teleport to="body">
      <div v-if="folderToCreateUnder !== null" class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999]" @click.stop>
        <div class="bg-[#121214] border border-[#27272a] rounded-lg shadow-2xl p-6 w-full max-w-sm" @click.stop>
          <h3 class="text-lg font-semibold text-[#fafafa] mb-4">新建子文件夹</h3>
          <div class="mb-6">
            <input
              type="text"
              v-model="newFolderName"
              autofocus
              placeholder="文件夹名称"
              class="w-full bg-[#1c1c1f] text-[#fafafa] text-sm rounded-md px-3 py-2 border border-[#27272a] focus:outline-none focus:border-[#3f3f46] transition-all placeholder:text-[#52525b]"
              @keydown.enter="confirmCreateFolder"
              @keydown.escape="folderToCreateUnder = null"
            />
          </div>
          <div class="flex justify-end gap-3">
            <button @click="folderToCreateUnder = null" class="px-4 py-2 text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors">取消</button>
            <button
              @click="confirmCreateFolder"
              :disabled="!newFolderName.trim()"
              class="px-4 py-2 text-sm bg-[#fafafa] text-[#09090b] hover:bg-[#a1a1aa] rounded-md transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >确定新建</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { Settings, Edit3, Trash2, Search, Folder, Check, CheckSquare, ChevronRight, ChevronDown } from 'lucide-vue-next';
import { useBlogStore } from '@/stores/blog';
import { flattenFolders } from '@/composables/useFolderTree';

const store = useBlogStore();
const router = useRouter();

const activeFolderId = ref('f_all');
const isBulkMode = ref(false);
const selectedFolderIds = ref<string[]>([]);
const expandedFolders = ref<Set<string>>(new Set());
const foldersToDelete = ref<string[] | null>(null);
const blogToDelete = ref<string | null>(null);
const foldersToMove = ref<string[] | null>(null);
const folderToCreateUnder = ref<string | null>(null);
const newFolderName = ref('');

const filteredBlogs = computed(() =>
  activeFolderId.value === 'f_all'
    ? store.blogs
    : store.blogs.filter(b => b.folderId === activeFolderId.value)
);

const visibleFolders = computed(() => flattenFolders(store.folders, expandedFolders.value));

function getFolderName(folderId: string): string {
  return store.folders.find(f => f.id === folderId)?.name || 'Unknown';
}

function toggleBulkMode() {
  isBulkMode.value = !isBulkMode.value;
  selectedFolderIds.value = [];
}

function toggleExpand(f: typeof store.folders[0], hasChildren: boolean) {
  if (!hasChildren) return;
  const next = new Set(expandedFolders.value);
  if (next.has(f.id)) next.delete(f.id);
  else next.add(f.id);
  expandedFolders.value = next;
}

function handleFolderClick(f: typeof store.folders[0]) {
  if (isBulkMode.value && f.id !== 'f_all') {
    const idx = selectedFolderIds.value.indexOf(f.id);
    if (idx >= 0) selectedFolderIds.value = selectedFolderIds.value.filter(id => id !== f.id);
    else selectedFolderIds.value = [...selectedFolderIds.value, f.id];
  } else if (!isBulkMode.value) {
    activeFolderId.value = f.id;
  }
}

function editBlog(id: string) {
  store.setActiveBlogId(id);
  router.push('/');
}

function confirmDeleteBlog() {
  if (blogToDelete.value) {
    store.deleteBlog(blogToDelete.value);
  }
  blogToDelete.value = null;
}

function startDeleteFolders() {
  foldersToDelete.value = [...selectedFolderIds.value];
  isBulkMode.value = false;
  selectedFolderIds.value = [];
}

function startMoveFolders() {
  foldersToMove.value = [...selectedFolderIds.value];
  isBulkMode.value = false;
  selectedFolderIds.value = [];
}

function startCreateFolder() {
  folderToCreateUnder.value = selectedFolderIds.value[0];
  newFolderName.value = '';
  isBulkMode.value = false;
  selectedFolderIds.value = [];
}

function confirmDeleteFolders() {
  if (foldersToDelete.value) {
    foldersToDelete.value.forEach(id => store.deleteFolder(id));
    if (foldersToDelete.value!.includes(activeFolderId.value)) activeFolderId.value = 'f_all';
    foldersToDelete.value = null;
  }
}

function moveFoldersTo(parentId: string | undefined) {
  if (foldersToMove.value) {
    foldersToMove.value.forEach(id => store.updateFolder(id, { parentId }));
    foldersToMove.value = null;
  }
}

function confirmCreateFolder() {
  if (newFolderName.value.trim() && folderToCreateUnder.value !== null) {
    store.addFolder({
      id: 'f_' + Date.now(),
      name: newFolderName.value.trim(),
      parentId: folderToCreateUnder.value === 'f_all' ? undefined : folderToCreateUnder.value
    });
    folderToCreateUnder.value = null;
  }
}
</script>
