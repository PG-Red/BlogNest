<template>
  <div class="flex h-full w-full bg-[#09090b]">
    <!-- List Column -->
    <div
      class="flex flex-col border-r border-[#27272a] h-full bg-[#121214] shrink-0 relative transition-all duration-300"
      :class="blogStore.isSidebarOpen ? 'w-[338px] pl-8 pr-6 pb-6 pt-6 opacity-100 z-20' : 'w-0 p-0 opacity-0 border-r-0 overflow-hidden'"
    >
      <div class="flex items-center justify-between mb-8">
        <div class="flex items-center gap-4">
          <div class="h-8 w-8 bg-[#27272a] text-[#fafafa] rounded-md items-center justify-center flex">
            <Tag class="w-4 h-4" />
          </div>
          <h1 class="text-xl font-bold tracking-tighter text-[#fafafa] font-display">标签</h1>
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

      <button class="mt-auto w-full py-2 border border-dashed border-[#3f3f46] rounded-md text-xs text-[#71717a] hover:border-[#a1a1aa] hover:text-[#a1a1aa] transition-all flex items-center justify-center gap-2">
        <Plus class="w-4 h-4" /> 新建标签 (New Tag)
      </button>
    </div>

    <!-- Main Tag Canvas -->
    <div class="flex-1 flex flex-col bg-[#09090b] overflow-hidden relative p-8 h-full overflow-y-auto">
      <div class="mb-8 flex justify-between items-end border-b border-[#27272a] pb-4">
        <div>
          <h2 class="text-lg font-semibold mb-1 text-[#fafafa]">自定义标签库</h2>
          <p class="text-sm text-[#a1a1aa]">将经常使用的Markdown片段制成标签，支持调整大小、重用和快速粘贴至博客。</p>
        </div>
      </div>

      <!-- Tags Masonry / Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-min">
        <div
          v-for="tag in filteredTags"
          :key="tag.id"
          class="bg-[#1c1c1f] rounded-lg p-5 border border-[#27272a] relative group hover:border-[#a1a1aa] transition-all cursor-move"
          :class="tag.width"
        >
          <div class="flex justify-between items-start mb-4">
            <div class="text-[10px] font-mono px-2 py-1 bg-[#18181b] rounded text-[#52525b] flex items-center gap-1.5 border border-[#27272a]">
              <Tag class="w-3 h-3" />
              #{{ tag.title.replace(/\s+/g, '') }}
            </div>
            <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button @click="editingTag = { ...tag }" class="p-1.5 text-[#71717a] hover:text-white hover:bg-[#27272a] rounded-md">
                <Maximize2 class="w-3 h-3" />
              </button>
              <button @click="handleCopy(tag)" class="p-1.5 text-[#71717a] hover:text-white hover:bg-[#27272a] rounded-md">
                <Check v-if="copiedId === tag.id" class="w-3 h-3 text-green-500" />
                <Copy v-else class="w-3 h-3" />
              </button>
              <button @click="tagToDelete = tag" class="p-1.5 text-red-400 hover:text-red-500 hover:bg-[#27272a] rounded-md">
                <Trash2 class="w-3 h-3" />
              </button>
            </div>
          </div>
          <div class="prose prose-sm prose-invert max-w-none prose-pre:bg-[#18181b] prose-pre:border prose-pre:border-[#27272a] prose-pre:my-0 prose-p:my-0">
            <div v-html="renderMarkdown(tag.content)" />
          </div>
        </div>
      </div>
    </div>

    <!-- Editing Dialog -->
    <Teleport to="body">
      <div v-if="editingTag" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" @click="showMoveDropdown = false">
        <div class="bg-[#121214] rounded-lg border border-[#27272a] shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col" @click.stop>
          <div class="flex items-center justify-between p-4 border-b border-[#27272a]">
            <h3 class="font-semibold text-sm text-[#fafafa]">编辑标签</h3>
            <button @click="editingTag = null; showMoveDropdown = false" class="text-[#71717a] hover:text-[#fafafa] transition-colors">
              <X class="w-5 h-5" />
            </button>
          </div>
          <div class="p-6 space-y-4">
            <div>
              <label class="block text-xs uppercase tracking-wider text-[#a1a1aa] mb-1.5">标题</label>
              <input
                v-model="editingTag.title"
                type="text"
                class="w-full bg-[#1c1c1f] text-[#fafafa] text-sm rounded-md px-4 py-2 focus:outline-none focus:border-[#3f3f46] border border-[#27272a] transition-all"
              />
            </div>
            <div>
              <label class="block text-xs uppercase tracking-wider text-[#a1a1aa] mb-1.5">内容</label>
              <textarea
                v-model="editingTag.content"
                rows="8"
                class="w-full bg-[#1c1c1f] text-[#fafafa] font-mono text-sm rounded-md px-4 py-3 focus:outline-none focus:border-[#3f3f46] border border-[#27272a] transition-all resize-none"
              />
            </div>
          </div>
          <div class="p-4 border-t border-[#27272a] flex justify-end gap-3">
            <button
              @click="editingTag = null; showMoveDropdown = false"
              class="px-4 py-2 rounded-md text-xs font-medium text-[#a1a1aa] hover:bg-[#27272a] transition-colors"
              id="edit-tag-cancel-btn"
            >取消</button>
            <div class="relative">
              <button
                type="button"
                @click.stop="showMoveDropdown = !showMoveDropdown"
                class="px-4 py-2 rounded-md text-xs font-medium text-[#a1a1aa] hover:text-[#fafafa] bg-white/[0.04] hover:bg-white/[0.08] border border-[#27272a] transition-all flex items-center gap-1.5"
                id="edit-tag-move-btn"
              >
                <Folder class="w-3.5 h-3.5" />
                <span>移动至: {{ getTagFolderName(editingTag.folderId) }}</span>
              </button>
              <div
                v-if="showMoveDropdown"
                class="absolute bottom-full right-0 mb-2 w-56 bg-[#18181b] border border-[#27272a] rounded-md shadow-xl py-1 z-50 max-h-48 overflow-y-auto"
                @click.stop
              >
                <div class="px-3 py-1.5 text-[10px] uppercase tracking-wider text-[#71717a] font-semibold border-b border-[#27272a] mb-1">选择目标文件夹</div>
                <button
                  v-for="folder in store.tagFolders.filter(f => f.id !== 'f_all')"
                  :key="folder.id"
                  type="button"
                  @click="editingTag!.folderId = folder.id; showMoveDropdown = false"
                  class="w-full text-left px-3 py-1.5 text-xs flex items-center justify-between transition-colors"
                  :class="editingTag!.folderId === folder.id ? 'bg-white/10 text-white font-medium' : 'text-[#a1a1aa] hover:bg-[#27272a] hover:text-[#fafafa]'"
                >
                  <span class="truncate">{{ folder.name }}</span>
                  <Check v-if="editingTag!.folderId === folder.id" class="w-3 h-3 text-white" />
                </button>
              </div>
            </div>
            <button
              @click="saveEditingTag"
              class="px-4 py-2 rounded-md text-xs font-bold bg-white text-black hover:bg-zinc-200 transition-colors"
              id="edit-tag-save-btn"
            >保存</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Delete Tag Modal -->
    <Teleport to="body">
      <div v-if="tagToDelete" class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999]" @click.stop>
        <div class="bg-[#121214] border border-[#27272a] rounded-lg shadow-2xl p-6 w-full max-w-sm" @click.stop>
          <h3 class="text-lg font-semibold text-[#fafafa] mb-2">删除标签</h3>
          <p class="text-sm text-[#a1a1aa] mb-6">
            确定要删除标签 <span class="text-[#fafafa] font-medium">#{{ tagToDelete.title.replace(/\s+/g, '') }}</span> 吗？此操作不可撤销。
          </p>
          <div class="flex justify-end gap-3">
            <button @click="tagToDelete = null" class="px-4 py-2 text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors">取消</button>
            <button
              @click="confirmDeleteTag"
              class="px-4 py-2 text-sm bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 rounded-md transition-colors font-medium"
            >确定删除</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Delete Folders Modal -->
    <Teleport to="body">
      <div v-if="foldersToDelete" class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999]" @click.stop>
        <div class="bg-[#121214] border border-[#27272a] rounded-lg shadow-2xl p-6 w-full max-w-sm" @click.stop>
          <h3 class="text-lg font-semibold text-[#fafafa] mb-2">删除文件夹</h3>
          <p class="text-sm text-[#a1a1aa] mb-6">确定要删除选中的 {{ foldersToDelete.length }} 个文件夹吗？此操作不可撤销。</p>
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
              v-for="f in store.tagFolders.filter(f => f.id !== 'f_all' && !foldersToMove!.includes(f.id))"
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
import { Plus, Maximize2, Tag, Copy, Trash2, Folder, Check, X, CheckSquare, ChevronRight, ChevronDown } from 'lucide-vue-next';
import MarkdownIt from 'markdown-it';
import { useBlogStore } from '@/stores/blog';
import { useTagStore } from '@/stores/tags';
import { flattenFolders } from '@/composables/useFolderTree';
import type { TagInfo } from '@/types';

const blogStore = useBlogStore();
const store = useTagStore();

const md = new MarkdownIt({ html: true, linkify: true });

const activeFolderId = ref('f_all');
const isBulkMode = ref(false);
const selectedFolderIds = ref<string[]>([]);
const expandedFolders = ref<Set<string>>(new Set());
const foldersToDelete = ref<string[] | null>(null);
const foldersToMove = ref<string[] | null>(null);
const folderToCreateUnder = ref<string | null>(null);
const newFolderName = ref('');

const editingTag = ref<TagInfo | null>(null);
const showMoveDropdown = ref(false);
const tagToDelete = ref<TagInfo | null>(null);
const copiedId = ref<string | null>(null);

const filteredTags = computed(() =>
  activeFolderId.value === 'f_all'
    ? store.tags
    : store.tags.filter(t => t.folderId === activeFolderId.value)
);

const visibleFolders = computed(() => flattenFolders(store.tagFolders, expandedFolders.value));

function renderMarkdown(content: string): string {
  return md.render(content);
}

function getTagFolderName(folderId?: string): string {
  return store.tagFolders.find(f => f.id === folderId)?.name || '未分类';
}

function handleCopy(tag: TagInfo) {
  navigator.clipboard.writeText(tag.content);
  copiedId.value = tag.id;
  setTimeout(() => { copiedId.value = null; }, 2000);
}

function toggleBulkMode() {
  isBulkMode.value = !isBulkMode.value;
  selectedFolderIds.value = [];
}

function toggleExpand(f: typeof store.tagFolders[0], hasChildren: boolean) {
  if (!hasChildren) return;
  const next = new Set(expandedFolders.value);
  if (next.has(f.id)) next.delete(f.id);
  else next.add(f.id);
  expandedFolders.value = next;
}

function handleFolderClick(f: typeof store.tagFolders[0]) {
  if (isBulkMode.value && f.id !== 'f_all') {
    const idx = selectedFolderIds.value.indexOf(f.id);
    if (idx >= 0) selectedFolderIds.value = selectedFolderIds.value.filter(id => id !== f.id);
    else selectedFolderIds.value = [...selectedFolderIds.value, f.id];
  } else if (!isBulkMode.value) {
    activeFolderId.value = f.id;
  }
}

function saveEditingTag() {
  if (editingTag.value) {
    store.updateTag(editingTag.value.id, editingTag.value);
    editingTag.value = null;
    showMoveDropdown.value = false;
  }
}

function confirmDeleteTag() {
  if (tagToDelete.value) {
    store.deleteTag(tagToDelete.value.id);
    tagToDelete.value = null;
  }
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
    foldersToDelete.value.forEach(id => store.deleteTagFolder(id));
    if (foldersToDelete.value!.includes(activeFolderId.value)) activeFolderId.value = 'f_all';
    foldersToDelete.value = null;
  }
}

function moveFoldersTo(parentId: string | undefined) {
  if (foldersToMove.value) {
    foldersToMove.value.forEach(id => store.updateTagFolder(id, { parentId }));
    foldersToMove.value = null;
  }
}

function confirmCreateFolder() {
  if (newFolderName.value.trim() && folderToCreateUnder.value !== null) {
    store.addTagFolder({
      id: 'tf_' + Date.now(),
      name: newFolderName.value.trim(),
      parentId: folderToCreateUnder.value === 'f_all' ? undefined : folderToCreateUnder.value
    });
    folderToCreateUnder.value = null;
  }
}
</script>
