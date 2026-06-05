<template>
  <div class="flex h-full w-full">
    <!-- Content Area -->
    <div class="flex flex-col flex-1 h-full overscroll-none border-r border-[#27272a]">
      <!-- Header -->
      <header class="flex items-center justify-between px-8 py-6 h-16 border-b border-[#27272a] bg-[#18181b] shrink-0">
        <div class="flex items-center gap-4">
          <h1 class="text-xl font-bold tracking-tighter text-[#fafafa] font-display">BlogNest</h1>
        </div>
        <div class="flex-1 max-w-md mx-8 relative hidden md:block">
          <Search class="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#71717a]" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search blogs..."
            class="w-full bg-[#1c1c1f] border border-[#27272a] text-[#fafafa] text-sm rounded-full pl-10 pr-4 py-1.5 focus:outline-none focus:border-[#3f3f46] transition-all"
          />
        </div>
        <div class="flex items-center gap-2">
          <button
            @click="triggerSaveDraft"
            :disabled="!activeBlog"
            class="py-1.5 px-3 text-xs font-bold rounded transition flex items-center gap-1.5 min-w-[62px] justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            :class="isSaved ? 'bg-emerald-600 hover:bg-emerald-700 text-white animate-pulse' : 'bg-[#27272a] text-[#fafafa] hover:bg-[#3f3f46] border border-[#3f3f46]'"
          >
            <template v-if="isSaved">
              <Check class="w-3.5 h-3.5" /> 已保存草稿
            </template>
            <template v-else>保存</template>
          </button>
          <button
            @click="triggerPublish"
            :disabled="!activeBlog"
            class="py-1.5 px-3 text-xs font-bold rounded transition flex items-center gap-1.5 min-w-[90px] justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            :class="isPublished ? 'bg-emerald-600 hover:bg-emerald-700 text-white animate-pulse' : 'bg-[#fafafa] text-[#09090b] hover:bg-zinc-200'"
          >
            <template v-if="isPublished">
              <Check class="w-3.5 h-3.5" /> 已发布
            </template>
            <template v-else>保存并发布</template>
          </button>
          <button
            @click="store.toggleRightSidebar()"
            class="hidden xl:flex p-2 ml-2 border border-[#27272a] rounded hover:bg-[#27272a] text-[#a1a1aa] hover:text-white transition"
            :title="store.isRightSidebarOpen ? '收起右侧栏' : '展开右侧栏'"
          >
            <PanelRightClose v-if="store.isRightSidebarOpen" class="w-4 h-4" />
            <PanelRight v-else class="w-4 h-4" />
          </button>
        </div>
      </header>

      <!-- Main Workspace -->
      <div class="flex flex-1 overflow-hidden bg-[#09090b]">
        <!-- Folders & List Column -->
        <div
          class="flex flex-col border-r border-[#27272a] h-full overflow-hidden bg-[#121214] shrink-0 transition-all duration-300"
          :class="store.isSidebarOpen ? 'w-[338px] pl-8 pr-6 pb-6 pt-6 opacity-100' : 'w-0 p-0 opacity-0 border-r-0'"
        >
          <div class="bg-[#1c1c1f] rounded-lg border border-[#27272a] p-4 mb-6 flex flex-col max-h-[45%]">
            <div class="flex items-center justify-between mb-4 shrink-0">
              <h3 class="text-xs font-medium uppercase tracking-wider text-[#a1a1aa]">选择文件夹</h3>
              <button @click="isAddingFolder = !isAddingFolder" class="text-[#71717a] hover:text-[#fafafa] transition-colors" title="新建文件夹">
                <FolderPlus class="w-3.5 h-3.5" />
              </button>
            </div>

            <div v-if="isAddingFolder" class="flex items-center gap-2 mb-4 bg-[#121214] p-1.5 rounded-md border border-[#3f3f46] shrink-0">
              <input
                v-model="newFolderName"
                type="text"
                placeholder="文件夹名称..."
                class="flex-1 bg-transparent text-xs text-[#fafafa] outline-none px-2 py-1"
                autofocus
                @keydown.enter="handleAddFolder"
                @keydown.escape="isAddingFolder = false; newFolderName = ''"
              />
            </div>

            <div class="space-y-1 overflow-y-auto pr-3 -mr-3">
              <div v-for="{ folder: f, level, hasChildren } in visibleFolders" :key="f.id" class="relative group flex flex-col gap-1 items-start w-full">
                <div class="flex items-center w-full relative">
                  <div v-if="level > 0" class="absolute left-[15px] top-1/2 -mt-px w-3 h-px bg-[#27272a] pointer-events-none" />
                  <div v-if="level > 0" class="absolute left-[15px] top-0 bottom-1/2 w-px bg-[#27272a] pointer-events-none" />
                  <button
                    @click.stop="toggleBlogFolder(f, hasChildren)"
                    class="absolute z-10 w-6 h-6 flex items-center justify-center rounded hover:bg-white/10 transition-colors text-[#a1a1aa] hover:text-[#fafafa]"
                    :class="[hasChildren ? 'opacity-100' : 'opacity-0 pointer-events-none', 'right-2']"
                  >
                    <ChevronDown v-if="expandedFolders.has(f.id)" class="w-3.5 h-3.5" />
                    <ChevronRight v-else class="w-3.5 h-3.5" />
                  </button>
                  <button
                    @click="activeFolderId = f.id"
                    class="w-full text-left py-2 pr-8 rounded-md items-center text-sm transition-all flex"
                    :class="activeFolderId === f.id ? 'bg-[#27272a] text-white' : 'text-[#a1a1aa] hover:bg-[#1c1c1f]'"
                    :style="{ paddingLeft: `${12 + level * 16}px` }"
                  >
                    <div class="flex items-center gap-2 truncate">
                      <Folder :class="['w-4 h-4 shrink-0', f.id === 'f_all' ? 'text-white fill-white opacity-100' : 'opacity-70']" />
                      <span class="truncate leading-none">{{ f.name }}</span>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between mb-4 mt-2 shrink-0">
            <span class="text-[10px] uppercase tracking-widest text-[#71717a]">文章列表</span>
            <button
              @click="handleCreateLongTestBlog"
              class="text-[10px] font-medium text-[#a1a1aa] hover:text-[#fafafa] bg-white/[0.04] hover:bg-white/[0.08] px-2 py-0.5 rounded border border-[#27272a] transition-all cursor-pointer"
              title="一键生成结构化的长文章，方便测试大纲折叠与滚动定位效果"
            >生成测试文章</button>
          </div>
          <div class="flex-1 overflow-y-scroll space-y-3 pr-4 -mr-4">
            <div
              v-for="blog in filteredBlogs"
              :key="blog.id"
              @click="store.setActiveBlogId(blog.id)"
              class="p-3 rounded-lg cursor-pointer transition-all border"
              :class="store.activeBlogId === blog.id ? 'bg-[#27272a] border-[#3f3f46]' : 'bg-[#1c1c1f] border-[#27272a] hover:border-[#a1a1aa]'"
            >
              <div class="flex justify-between items-start mb-2">
                <span class="text-[10px] font-mono text-[#52525b] px-1 bg-[#18181b] rounded">
                  #{{ getFolderName(blog.folderId) }}
                </span>
              </div>
              <h3 class="font-semibold text-sm line-clamp-2 leading-snug mb-2 text-[#fafafa]">{{ blog.title }}</h3>
              <div class="flex items-center text-[10px] text-[#71717a]">{{ blog.date }}</div>
            </div>
          </div>
        </div>

        <!-- Editor/Viewer Column -->
        <div class="flex-1 flex flex-col bg-[#09090b] overflow-hidden">
          <!-- Multi-Window Tabs Bar -->
          <div v-if="store.openBlogIds.length > 0" class="bg-[#121214] border-b border-[#27272a] overflow-x-auto min-h-[44px] flex items-center px-6 shrink-0 scrollbar-none justify-between gap-4">
            <div class="flex items-center gap-1.5 overflow-x-auto py-1.5 scrollbar-none flex-1">
              <div
                v-for="tabId in store.openBlogIds"
                :key="tabId"
                @click="store.setActiveBlogId(tabId)"
                class="group relative flex items-center gap-2 px-3 py-1.5 text-xs rounded border transition-all cursor-pointer font-sans select-none max-w-[130px] md:max-w-[180px] shrink-0"
                :class="store.activeBlogId === tabId ? 'bg-[#1c1c1f] border-[#3f3f46] text-white font-medium shadow-sm' : 'bg-[#0c0c0e] border-transparent text-[#71717a] hover:text-[#a1a1aa] hover:bg-[#18181b]'"
              >
                <span class="truncate pr-1" :title="getTabTitle(tabId)">{{ getTabTitle(tabId) }}</span>
                <button
                  @click.stop="handleCloseTabClick(tabId)"
                  class="p-0.5 rounded-full hover:bg-white/15 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity text-[#a1a1aa] hover:text-white shrink-0 ml-auto"
                  title="关闭标签页"
                >
                  <X class="w-2.5 h-2.5" />
                </button>
              </div>
              <button
                @click="handleCreateBlog"
                class="p-1 px-[7px] py-[7px] rounded border border-dashed border-[#27272a] hover:border-[#a1a1aa] bg-[#121214] hover:bg-[#1c1c1f]/50 text-[#71717a] hover:text-white transition flex items-center justify-center shrink-0"
                title="新建标签页"
              >
                <Plus class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <!-- Empty State -->
          <div v-if="!activeBlog" class="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#09090b]">
            <div class="w-16 h-16 rounded-2xl bg-[#1c1c1f] flex items-center justify-center border border-[#27272a] text-[#52525b] mb-4">
              <Plus class="w-8 h-8 font-extralight" />
            </div>
            <h3 class="text-sm font-semibold text-white mb-1">暂无打开的博客</h3>
            <p class="text-xs text-[#71717a] max-w-sm mb-6 leading-relaxed">
              您可以点击左侧列表中的文章展开标签页，或者点击上方"新建"按钮创建一篇新博客进行多窗口切换编辑。
            </p>
            <button @click="handleCreateBlog" class="py-1.5 px-4 bg-[#fafafa] text-[#09090b] text-xs font-bold rounded hover:bg-zinc-200 transition">
              新建文章
            </button>
          </div>

          <!-- Editor Container -->
          <div
            v-else
            id="editor-container"
            class="flex-1 overflow-y-auto bg-[#09090b] relative flex flex-col"
            @click="onEditorContainerClick"
          >
            <div
              id="editor-sheet"
              class="max-w-5xl w-full mx-auto px-8 md:px-16 pt-4 pb-12 flex-1 flex flex-col cursor-text prose-pre:p-0 prose-pre:bg-transparent"
              @click="onEditorSheetClick"
            >
              <!-- Source Code Mode -->
              <div v-if="viewMode === 'edit'" class="flex-1 flex flex-col w-full h-full">
                <textarea
                  ref="textareaRef"
                  class="w-full flex-1 resize-none outline-none bg-transparent text-[#fafafa] font-mono leading-relaxed text-sm placeholder-zinc-600 focus:ring-0 focus:outline-none"
                  :value="activeBlog?.content || ''"
                  @input="handleContentChange"
                  @drop="handleDrop"
                  @dragover.prevent
                  :key="activeBlog?.id"
                  placeholder="# 开始写 Markdown 内容..."
                  autofocus
                />
              </div>

              <!-- WYSIWYG Mode -->
              <div v-else class="flex-1 flex flex-col outline-none">
                <EditorContent :editor="editor" class="outline-none" />
              </div>
            </div>
          </div>

          <!-- Bottom Info Bar -->
          <footer class="h-8 bg-[#18181b] border-t border-[#27272a] px-4 flex items-center justify-between text-[10px] text-[#52525b] shrink-0 font-sans mt-auto">
            <div class="flex space-x-4 items-center">
              <button
                @click="viewMode = viewMode === 'edit' ? 'preview' : 'edit'"
                :disabled="!activeBlog"
                class="disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 px-2 py-0.5 bg-[#27272a] hover:bg-[#3f3f46] text-[#fafafa] font-semibold rounded border border-[#3f3f46] transition-colors text-[10px]"
                :title="viewMode === 'edit' ? '退出源码模式' : '源码模式'"
              >
                <Code class="w-3 h-3" />
                {{ viewMode === 'edit' ? '退出源码模式' : '源码模式' }}
              </button>
              <div class="w-px h-3 bg-[#27272a]" />
              <span>格式：Markdown (Live Preview)</span>
              <span>状态：已自动同步</span>
            </div>
            <div class="flex space-x-3 items-center font-mono text-[10px] text-[#52525b]">
              <span>{{ wordCount }} 词</span>
              <span>|</span>
              <span>{{ charCount }} 字符</span>
              <span>|</span>
              <span>UTF-8</span>
            </div>
          </footer>
        </div>
      </div>
    </div>

    <!-- Right Sidebar - Outline & Tags -->
    <div
      class="bg-[#121214] flex-col border-l border-[#27272a] hidden xl:flex shrink-0 overflow-hidden relative"
      :class="[isResizingRight ? '' : 'transition-all duration-300', store.isRightSidebarOpen ? 'opacity-100' : 'w-0 p-0 opacity-0 border-l-0']"
      :style="{ width: store.isRightSidebarOpen ? `${rightSidebarWidth}px` : '0px' }"
    >
      <div
        v-if="store.isRightSidebarOpen"
        class="absolute left-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-[#3f3f46] z-10 transition-colors"
        @mousedown="startResizeRight"
      />
      <div class="flex border-b border-[#27272a]">
        <button
          class="flex-1 p-3 text-xs font-semibold uppercase tracking-wider text-center border-b-2 transition-colors"
          :class="rightSidebarTab === 'outline' ? 'border-[#fafafa] text-[#fafafa]' : 'border-transparent text-[#71717a] hover:bg-white/[0.02]'"
          @click="rightSidebarTab = 'outline'"
        >大纲</button>
        <button
          class="flex-1 p-3 text-xs font-semibold uppercase tracking-wider text-center border-b-2 transition-colors"
          :class="rightSidebarTab === 'tags' ? 'border-[#fafafa] text-[#fafafa]' : 'border-transparent text-[#71717a] hover:bg-white/[0.02]'"
          @click="rightSidebarTab = 'tags'"
        >标签库</button>
      </div>

      <!-- Outline Tab -->
      <div v-if="rightSidebarTab === 'outline'" class="p-4 overflow-y-auto flex-1 flex flex-col min-h-0">
        <div v-if="outline.length === 0" class="flex flex-col items-center justify-center p-8 text-center text-xs text-[#71717a] font-medium">
          暂无标题目录
        </div>
        <div v-else class="space-y-1">
          <OutlineTree
            :nodes="outlineTree"
            :parentHasNextSibling="[]"
            :activeHeadingId="activeHeadingId"
            :collapsedHeadings="collapsedHeadings"
            :activeBlogId="store.activeBlogId"
            @select="scrollEditorToHeading"
            @toggleCollapse="toggleHeadingCollapse"
          />
        </div>
      </div>

      <!-- Tags Tab -->
      <div v-else class="p-6 overflow-y-auto flex flex-col gap-4">
        <div class="flex flex-col gap-3 pb-3 border-b border-[#27272a]">
          <div class="flex items-center justify-between">
            <p class="text-[11px] font-medium text-[#fafafa] uppercase tracking-wider">选择标签文件夹</p>
            <button @click="handleExtractTag" class="text-[10px] px-2 py-1 bg-[#27272a] border border-[#3f3f46] rounded text-white hover:bg-[#3f3f46] transition">
              截取
            </button>
          </div>
          <div class="space-y-1">
            <div v-for="{ folder, level, hasChildren } in visibleTagFolders" :key="folder.id" class="relative group flex flex-col gap-1 items-start w-full">
              <div class="flex items-center w-full relative">
                <div v-if="level > 0" class="absolute left-[15px] top-1/2 -mt-px w-3 h-px bg-[#27272a] pointer-events-none" />
                <div v-if="level > 0" class="absolute left-[15px] top-0 bottom-1/2 w-px bg-[#27272a] pointer-events-none" />
                <button
                  @click.stop="toggleTagFolder(folder, hasChildren)"
                  class="absolute z-10 w-6 h-6 flex items-center justify-center rounded hover:bg-white/10 transition-colors text-[#a1a1aa] hover:text-[#fafafa]"
                  :class="[hasChildren ? 'opacity-100' : 'opacity-0 pointer-events-none', 'right-2']"
                >
                  <ChevronDown v-if="expandedTagFolders.has(folder.id)" class="w-3.5 h-3.5" />
                  <ChevronRight v-else class="w-3.5 h-3.5" />
                </button>
                <button
                  @click="activeTagFolderId = folder.id"
                  class="w-full text-left py-2 pr-8 rounded-md items-center text-xs transition-all flex"
                  :class="activeTagFolderId === folder.id ? 'bg-[#27272a] text-white' : 'text-[#a1a1aa] hover:bg-[#1c1c1f]'"
                  :style="{ paddingLeft: `${12 + level * 16}px` }"
                >
                  <div class="flex items-center gap-2 truncate">
                    <Folder :class="['w-3.5 h-3.5 shrink-0', folder.id === 'f_all' ? 'text-white fill-white opacity-100' : 'opacity-70']" />
                    <span class="truncate leading-none">{{ folder.name }}</span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
        <p class="text-[10px] text-[#71717a] -mb-1">拖拽下方标签至编辑器中使用</p>
        <p v-if="filteredTags.length === 0" class="text-xs text-[#52525b] text-center mt-4">该文件夹下暂无标签</p>
        <div
          v-for="tag in filteredTags"
          :key="tag.id"
          class="p-3 bg-[#1c1c1f] border border-[#27272a] rounded cursor-grab hover:border-[#a1a1aa] transition-colors text-xs text-[#a1a1aa]"
          draggable
          @dragstart="handleDragStart($event, tag.content)"
        >
          <div class="flex items-center gap-2 text-[#fafafa] font-medium mb-2">
            <Tag class="w-3 h-3" /> {{ tag.title }}
          </div>
          <div class="truncate text-[10px] bg-[#121214] p-1.5 rounded font-mono border border-[#27272a]">
            {{ tag.type === 'image' ? '[Image Tag]' : tag.content.slice(0, 30) + '...' }}
          </div>
        </div>
      </div>
    </div>

    <!-- Tag Extraction Modal -->
    <Teleport to="body">
      <div v-if="extractModalOpen" class="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
        <div class="bg-[#121214] rounded-xl border border-[#27272a] shadow-2xl w-full max-w-xl overflow-hidden flex flex-col relative">
          <div class="flex flex-col items-center text-center p-6 pt-8 pb-3">
            <div class="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
              <Tag class="w-5 h-5 text-emerald-500" />
            </div>
            <h3 class="font-bold text-base text-[#fafafa] tracking-tight">从编辑器中截取标签</h3>
            <p class="text-xs text-[#a1a1aa] mt-2 leading-relaxed px-4">将光标选中的文本或自定义卡片内容保存为模块化可复用的标签</p>
          </div>
          <div class="px-6 pb-6 space-y-4 max-h-[60vh] overflow-y-auto">
            <div v-if="validationError" class="p-3 border border-red-500/20 bg-red-500/10 text-red-400 text-xs rounded-md">{{ validationError }}</div>
            <div v-if="extractContent === ''" class="p-3 border border-amber-500/20 bg-amber-500/10 text-[#d4d4d8] text-xs rounded-md leading-relaxed">
              ⚠️ 您当前未在左侧编辑器中划选任何文本。您可以直接在下方手动编辑内容以保存为标签。
            </div>
            <div class="space-y-1.5">
              <label class="text-[10px] font-mono uppercase tracking-widest text-[#71717a]">标签标题 <span class="text-[#f43f5e]">*</span></label>
              <input v-model="extractTitle" type="text" placeholder="请输入标签标题..." class="w-full bg-[#09090b] text-[#fafafa] border border-[#27272a] rounded p-2.5 text-xs focus:outline-none focus:border-[#fafafa] transition-colors" />
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="text-[10px] font-mono uppercase tracking-widest text-[#71717a]">标签类型</label>
                <select v-model="extractType" @change="onExtractTypeChange" class="w-full bg-[#09090b] text-[#fafafa] border border-[#27272a] rounded p-2.5 text-xs focus:outline-none focus:border-[#fafafa] transition-colors appearance-none">
                  <option value="markdown">Markdown 格式</option>
                  <option value="code">Code (代码块) 格式</option>
                  <option value="text">纯文本格式</option>
                </select>
              </div>
              <div class="space-y-1.5">
                <label class="text-[10px] font-mono uppercase tracking-widest text-[#71717a]">显示占比 (标签页内)</label>
                <select v-model="extractWidth" class="w-full bg-[#09090b] text-[#fafafa] border border-[#27272a] rounded p-2.5 text-xs focus:outline-none focus:border-[#fafafa] transition-colors appearance-none">
                  <option value="col-span-1">标准 (1/3 占比)</option>
                  <option value="col-span-2">中等 (2/3 占比)</option>
                  <option value="col-span-3">通栏 (全宽 占比)</option>
                </select>
              </div>
            </div>
            <div class="space-y-1.5">
              <label class="text-[10px] font-mono uppercase tracking-widest text-[#71717a]">所属标签分类文件夹 <span class="text-[#f43f5e]">*</span></label>
              <div class="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto p-2 bg-[#09090b] rounded-md border border-[#27272a]">
                <button
                  v-for="folder in tagStore.tagFolders.filter(f => f.id !== 'f_all')"
                  :key="folder.id"
                  type="button"
                  @click="extractFolderId = folder.id"
                  class="flex items-center gap-2 p-2 text-xs border rounded-md transition-all text-left"
                  :class="extractFolderId === folder.id ? 'bg-white/10 border-[#fafafa] text-[#fafafa] font-medium' : 'bg-[#1c1c1f]/50 border-transparent text-[#a1a1aa] hover:border-[#3f3f46] hover:text-[#fafafa]'"
                >
                  <Folder class="w-3.5 h-3.5 shrink-0 opacity-60" />
                  <span class="truncate">{{ folder.name }}</span>
                </button>
              </div>
            </div>
            <div class="space-y-1.5">
              <label class="text-[10px] font-mono uppercase tracking-widest text-[#71717a]">截取/编辑内容 <span class="text-[#f43f5e]">*</span></label>
              <textarea
                v-model="extractContent"
                rows="4"
                placeholder="在此输入或调整要截取的标签内容..."
                class="w-full bg-[#09090b] text-[#fafafa] border border-[#27272a] rounded p-2.5 text-xs focus:outline-none focus:border-[#fafafa] transition-colors font-mono resize-none"
                id="extract-textarea"
              />
            </div>
          </div>
          <div class="p-4 bg-[#161619] border-t border-[#27272a] grid grid-cols-2 gap-2">
            <button type="button" @click="extractModalOpen = false" class="px-3 py-2 bg-[#27272a] hover:bg-[#3f3f46] text-[#fafafa] border border-[#3f3f46] rounded-md text-xs font-bold transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] text-center">取消</button>
            <button type="button" @click="confirmExtractTag" class="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-bold shadow-[0_2px_10px_rgba(16,185,129,0.15)] transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] text-center">保存</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Image Preview Overlay -->
    <Teleport to="body">
      <div
        v-if="previewImgUrl"
        @click="previewImgUrl = null"
        class="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md cursor-zoom-out select-none"
      >
        <img :src="previewImgUrl" alt="Zoomed preview" class="max-w-[95vw] max-h-[92vh] object-contain rounded-lg shadow-2xl border border-zinc-900 transition-all select-none" />
      </div>
    </Teleport>

    <!-- Title Modal -->
    <Teleport to="body">
      <div v-if="titleModalOpen" class="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
        <div class="bg-[#121214] rounded-xl border border-[#27272a] shadow-2xl w-full max-w-sm overflow-hidden flex flex-col relative">
          <div class="flex flex-col items-center text-center p-6 pt-8 pb-4">
            <div class="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
              <FileText class="w-5 h-5 text-emerald-500" />
            </div>
            <h3 class="font-bold text-base text-[#fafafa] tracking-tight">设置文章标题</h3>
            <p class="text-xs text-[#a1a1aa] mt-2 leading-relaxed px-1">在保存或发布之前，请为您的文章输入一个好听的标题，方便后续查找与归档。</p>
          </div>
          <form @submit.prevent="handleTitleSubmit" class="flex flex-col">
            <div class="px-6 pb-6 space-y-1.5">
              <input
                v-model="customTitle"
                type="text"
                required
                autofocus
                placeholder="例如: 探索响应式框架的奥秘..."
                class="w-full bg-[#09090b] text-[#fafafa] border border-[#27272a] rounded p-2.5 text-xs focus:outline-none focus:border-[#fafafa] transition-colors"
                @input="titleError = ''"
              />
              <p v-if="titleError" class="text-xs text-rose-500 mt-1">{{ titleError }}</p>
            </div>
            <div class="p-4 bg-[#161619] border-t border-[#27272a] grid grid-cols-2 gap-2">
              <button type="button" @click="titleModalOpen = false; saveActionType = null" class="px-3 py-2 bg-[#27272a] hover:bg-[#3f3f46] text-[#fafafa] border border-[#3f3f46] rounded-md text-xs font-bold transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] text-center">取消</button>
              <button type="submit" class="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-bold shadow-[0_2px_10px_rgba(16,185,129,0.15)] transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] text-center">确定</button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- Save / Publish Confirmation Modal -->
    <Teleport to="body">
      <div v-if="confirmModalOpen" class="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
        <div class="bg-[#121214] rounded-xl border border-[#27272a] shadow-2xl w-full max-w-sm overflow-hidden flex flex-col relative">
          <div class="flex flex-col items-center text-center p-6 pt-8 pb-4">
            <div class="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
              <Check class="w-5 h-5 text-emerald-500" />
            </div>
            <h3 class="font-bold text-base text-[#fafafa] tracking-tight">{{ saveActionType === 'publish' ? '确认发布文章' : '确认保存草稿' }}</h3>
            <p class="text-xs text-[#a1a1aa] mt-3 leading-relaxed px-1">
              {{ saveActionType === 'publish' ? '您确认要发布这篇文章吗？状态更新为已发布后，文章将在线公开浏览。' : '将当前文章状态保存为"草稿"，您可以随时继续编辑。确认要保存吗？' }}
            </p>
          </div>
          <div class="p-4 bg-[#161619] border-t border-[#27272a] grid grid-cols-2 gap-2">
            <button type="button" @click="confirmModalOpen = false; saveActionType = null" class="px-3 py-2 bg-[#27272a] hover:bg-[#3f3f46] text-[#fafafa] border border-[#3f3f46] rounded-md text-xs font-bold transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] text-center">取消</button>
            <button type="button" @click="executeConfirmAction" class="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-bold shadow-[0_2px_10px_rgba(16,185,129,0.15)] transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] text-center">确认</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Unsaved Changes Tab Close Modal -->
    <Teleport to="body">
      <div v-if="tabCloseConfirmOpen" class="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
        <div class="bg-[#121214] rounded-xl border border-[#27272a] shadow-2xl w-full max-w-sm overflow-hidden flex flex-col relative">
          <div class="flex flex-col items-center text-center p-6 pt-8">
            <div class="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-4 shadow-[0_0_15px_rgba(245,158,11,0.15)]">
              <AlertTriangle class="w-5 h-5 text-amber-500" />
            </div>
            <h3 class="font-bold text-base text-[#fafafa] tracking-tight">检测到未保存的改动</h3>
            <p class="text-xs text-[#a1a1aa] mt-3 leading-relaxed px-1">
              此新建窗口中含有尚未保存的文章草稿。如果直接关闭，<span class="text-[#fafafa] font-semibold">当前撰写的内容将会永久丢失</span>，且无法恢复。
            </p>
          </div>
          <div class="p-4 bg-[#161619] border-t border-[#27272a] grid grid-cols-3 gap-2">
            <button type="button" @click="tabCloseConfirmOpen = false; tabIdToClose = null" class="px-3 py-2 bg-[#27272a] hover:bg-[#3f3f46] text-[#fafafa] border border-[#3f3f46] rounded-md text-xs font-bold transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] text-center">取消</button>
            <button type="button" @click="handleSaveAndCloseTab" class="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-bold shadow-[0_2px_10px_rgba(16,185,129,0.15)] transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] text-center">保存</button>
            <button type="button" @click="handleConfirmCloseTab" class="px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-md text-xs font-bold shadow-[0_2px_10px_rgba(225,29,72,0.15)] transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] text-center">关闭</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { Search, Plus, Code, Tag, FolderPlus, PanelRightOpen, PanelRightClose, PanelRight, Folder, ChevronRight, ChevronDown, X, Check, AlertTriangle, FileText } from 'lucide-vue-next';
import { cn } from '@/utils/cn';
import { useBlogStore } from '@/stores/blog';
import { useTagStore } from '@/stores/tags';
import { useEditor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import { Markdown } from 'tiptap-markdown';
import { Link } from '@tiptap/extension-link';
import { TaskList } from '@tiptap/extension-task-list';
import { TaskItem } from '@tiptap/extension-task-item';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';

import 'katex/dist/katex.min.css';
import mermaid from 'mermaid';

import '@/utils/prism-loader';
import 'prismjs/themes/prism-tomorrow.css';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-scss';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-go';
import 'prismjs/components/prism-rust';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-bash';

import {
  EmojiExtension,
  CustomHighlight,
  MathInline,
  MathBlock,
  MermaidBlock,
  TocBlock,
  CustomCodeBlock,
} from '@/extensions';

import OutlineTree from '@/components/BlogEditor/OutlineTree.vue';
import type { Blog, TagInfo } from '@/types';
import type { OutlineNode } from '@/types';
import { buildOutlineTree, parseOutline, matchTitle, stripMarkdown } from '@/composables/useOutline';
import { flattenFolders } from '@/composables/useFolderTree';
import { useResize } from '@/composables/useResize';

// Initialize Mermaid
mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'loose',
  themeVariables: {
    background: '#09090b',
    primaryColor: '#1c1c1f',
    primaryTextColor: '#fafafa',
  }
});

// ---- Store & State ----
const store = useBlogStore();
const tagStore = useTagStore();

const activeFolderId = ref('f_all');
const rightSidebarTab = ref<'outline' | 'tags'>('tags');
const viewMode = ref<'edit' | 'preview'>('preview');
const isAddingFolder = ref(false);
const newFolderName = ref('');
const searchQuery = ref('');
const activeTagFolderId = ref('f_all');
const expandedFolders = ref<Set<string>>(new Set());
const expandedTagFolders = ref<Set<string>>(new Set());

// Tag extraction
const extractModalOpen = ref(false);
const extractTitle = ref('');
const extractContent = ref('');
const extractFolderId = ref('f_all');
const extractType = ref<'markdown' | 'code' | 'text' | 'image'>('markdown');
const extractWidth = ref<'col-span-1' | 'col-span-2' | 'col-span-3'>('col-span-1');
const validationError = ref('');
const previewImgUrl = ref<string | null>(null);
const originalContentRef = ref('');

// Save states
const isSaved = ref(false);
const isPublished = ref(false);

// Title modal
const titleModalOpen = ref(false);
const customTitle = ref('');
const titleError = ref('');
const saveActionType = ref<'draft' | 'publish' | null>(null);
const confirmModalOpen = ref(false);

// Tab close
const newlyCreatedUnsavedIds = ref<string[]>([]);
const tabCloseConfirmOpen = ref(false);
const tabIdToClose = ref<string | null>(null);

// Resize
const { width: rightSidebarWidth, isResizing: isResizingRight, startResize: startResizeRight } = useResize(256);

// Outline
const activeHeadingId = ref<string | null>(null);
function loadCollapsedHeadings(): Record<string, boolean> {
  try {
    const saved = localStorage.getItem('blog_collapsed_headings');
    return saved ? JSON.parse(saved) : {};
  } catch { return {}; }
}
const collapsedHeadings = ref<Record<string, boolean>>(loadCollapsedHeadings());

// Textarea ref
const textareaRef = ref<HTMLTextAreaElement | null>(null);

// ---- Computed ----
const filteredBlogs = computed(() => {
  return (activeFolderId.value === 'f_all' ? store.blogs : store.blogs.filter(b => b.folderId === activeFolderId.value))
    .filter(b => b.title.toLowerCase().includes(searchQuery.value.toLowerCase()) || b.content.toLowerCase().includes(searchQuery.value.toLowerCase()));
});

const activeBlog = computed(() => {
  if (!store.activeBlogId || !store.openBlogIds.includes(store.activeBlogId)) return null;
  return store.blogs.find(b => b.id === store.activeBlogId) || null;
});

const filteredTags = computed(() =>
  activeTagFolderId.value === 'f_all' ? tagStore.tags : tagStore.tags.filter(t => t.folderId === activeTagFolderId.value)
);

const outline = computed(() => parseOutline(activeBlog.value?.content || ''));
const outlineTree = computed(() => buildOutlineTree(outline.value));

const wordCount = computed(() => {
  if (!activeBlog.value?.content) return 0;
  const matches = activeBlog.value.content.match(/[一-龥]|\b\w+\b/g);
  return matches ? matches.length : 0;
});

const charCount = computed(() => activeBlog.value?.content ? activeBlog.value.content.length : 0);

// ---- Folder Flattening ----
const visibleFolders = computed(() => flattenFolders(store.folders, expandedFolders.value));
const visibleTagFolders = computed(() => flattenFolders(tagStore.tagFolders, expandedTagFolders.value));

// ---- Editor Setup ----
const editor = useEditor({
  extensions: [
    StarterKit.configure({ codeBlock: false }),
    Markdown,
    Link.configure({
      openOnClick: true,
      HTMLAttributes: { target: '_blank', rel: 'noopener noreferrer', class: 'text-[#10b981] hover:text-[#34d399] underline transition-colors cursor-pointer' },
    }),
    TaskList,
    TaskItem.configure({ nested: true, HTMLAttributes: { class: 'flex items-start gap-2' } }),
    CustomHighlight,
    Table.configure({ resizable: true }),
    TableRow,
    TableHeader,
    TableCell,
    MathInline,
    MathBlock,
    MermaidBlock,
    TocBlock,
    EmojiExtension,
    CustomCodeBlock,
  ],
  content: activeBlog.value?.content || '',
  editorProps: {
    attributes: {
      class: 'prose prose-invert prose-sm md:prose-base max-w-none focus:outline-none min-h-[550px] whitespace-pre-wrap text-[#d4d4d8] font-sans selection:bg-[#27272a] [&_p]:my-2 [&_p]:leading-relaxed [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:text-white [&_h1]:my-4 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-white [&_h2]:my-3 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-white [&_h3]:my-2 [&_h4]:text-lg [&_h4]:font-semibold [&_h4]:text-white [&_h4]:my-2 [&_pre]:bg-zinc-900 [&_pre]:p-4 [&_pre]:rounded [&_pre]:font-mono [&_pre]:text-emerald-400 [&_blockquote]:border-l-2 [&_blockquote]:border-zinc-700 [&_blockquote]:pl-4 [&_blockquote]:italic [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-5 [&_ol]:pl-5',
    },
    handleDrop: (view: any, event: any) => {
      const content = event.dataTransfer?.getData('text/plain');
      if (!content) return false;
      const coordinates = view.posAtCoords({ left: event.clientX, top: event.clientY });
      if (!coordinates) return false;
      event.preventDefault();
      let inserted = false;
      try {
        const markdownStorage = (editor.value as any)?.storage?.markdown;
        if (markdownStorage && markdownStorage.parser) {
          const doc = markdownStorage.parser.parse(content);
          if (doc) {
            editor.value?.chain().focus().insertContentAt(coordinates.pos, doc.toJSON()).run();
            inserted = true;
          }
        }
      } catch (error) {
        console.error("Error inserting markdown via parser:", error);
      }
      if (!inserted) {
        editor.value?.chain().focus().insertContentAt(coordinates.pos, content).run();
      }
      return true;
    },
    handleKeyDown: (_view: any, event: KeyboardEvent) => {
      const isMod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      if (isMod && key === 'b') { editor.value?.commands.toggleBold(); return true; }
      if (isMod && key === 'i') { editor.value?.commands.toggleItalic(); return true; }
      if (isMod && event.shiftKey && key === 's') { editor.value?.commands.toggleStrike(); return true; }
      if (isMod && key === 'k') {
        event.preventDefault();
        const url = window.prompt('请输入链接 URL:', 'https://');
        if (url) editor.value?.commands.setLink({ href: url, target: '_blank' });
        return true;
      }
      if (isMod && event.altKey && key === 'c') { editor.value?.commands.toggleCodeBlock(); return true; }
      return false;
    },
  },
  onUpdate: ({ editor: ed }) => {
    const markdown = (ed.storage as any).markdown.getMarkdown();
    if (activeBlog.value) {
      store.updateBlog(activeBlog.value.id, { content: markdown });
    }
  },
});

// Hot-swap editor content when switching blogs
watch([() => activeBlog.value?.id, () => activeBlog.value?.content], ([newId, newContent], [oldId]) => {
  if (editor.value && activeBlog.value && newId !== oldId) {
    const currentMarkdown = (editor.value.storage as any).markdown.getMarkdown();
    if (currentMarkdown !== newContent) {
      editor.value.commands.setContent(newContent || '');
    }
  }
});

// ---- Helpers ----
function getFolderName(folderId: string): string {
  return store.folders.find(f => f.id === folderId)?.name || 'Unknown';
}

function getTabTitle(tabId: string): string {
  const tabBlog = store.blogs.find(b => b.id === tabId);
  return tabBlog?.title || '无标题';
}

// ---- Folder Actions ----
function toggleBlogFolder(f: typeof store.folders[0], hasChildren: boolean) {
  if (!hasChildren) return;
  const next = new Set(expandedFolders.value);
  if (next.has(f.id)) next.delete(f.id); else next.add(f.id);
  expandedFolders.value = next;
}

function toggleTagFolder(f: typeof tagStore.tagFolders[0], hasChildren: boolean) {
  if (!hasChildren) return;
  const next = new Set(expandedTagFolders.value);
  if (next.has(f.id)) next.delete(f.id); else next.add(f.id);
  expandedTagFolders.value = next;
}

function handleAddFolder() {
  if (newFolderName.value.trim()) {
    const parentId = activeFolderId.value === 'f_all' ? undefined : activeFolderId.value;
    store.addFolder({ id: 'f_' + Date.now(), name: newFolderName.value.trim(), parentId });
    if (parentId) {
      const next = new Set(expandedFolders.value);
      next.add(parentId);
      expandedFolders.value = next;
    }
    newFolderName.value = '';
    isAddingFolder.value = false;
  }
}

// ---- Blog Actions ----
function handleCreateBlog() {
  const newId = 'b_' + Date.now();
  const newBlog: Blog = {
    id: newId,
    title: '未命名文章',
    date: new Date().toISOString().split('T')[0],
    folderId: activeFolderId.value === 'f_all' ? 'f1' : activeFolderId.value,
    content: '',
    status: 'Draft'
  };
  store.addBlog(newBlog);
  newlyCreatedUnsavedIds.value = [...newlyCreatedUnsavedIds.value, newId];
}

function handleCreateLongTestBlog() {
  const newId = 'b_test_' + Date.now();
  const longContent = `# 现代前端架构与多端状态同步实践指南

本文将深入探讨现代前端架构的发展趋势，特别是如何利用先进的设计模式、本地持久化策略以及多端状态同步机制，构建高性能、高可用的现代 Web 应用。

## 1. 现代前端面临的架构挑战

在复杂的单页应用（SPA）与混合应用中，前端架构的复杂性已经远超从前。为了应对这些挑战，我们需要从多个层面进行架构优化。

### 1.1 数据流管理的演进
传统的全双工通信（如 WebSockets）和单向数据流（如 Redux）在不同的场景下各有优劣。我们需要权衡以下几个方面：
* **开发体验 (DX)**：简单直观的 API 能显著降低开发成本和心智负担。
* **运行效率**：避免不必要的全量重渲染。
* **数据一致性**：多终端、并发操作下的最终一致性保障。

### 1.2 本地优先（Local-First）设计哲学
本地优先设计旨在提供瞬时响应的用户体验，即使在离线状态下也能正常工作。这就是为什么我们需要储存架构。

#### 1.2.1 客户端存储介质选择
根据不同的数据规模与索引需求，选择合适的存储层：
* **LocalStorage**：适合轻量级的配置参数、简单的会话标记（如主题、临时 Token）。
* **IndexedDB**：适合持久化大规模的结构化实体，支持高频异步读写和二级索引。

#### 1.2.2 离线冲突解决机制 (CRDTs)
实现多设备离线修改在重新连网时的无损合并，需要引入冲突解决算法。

---

## 2. 状态管理与响应式系统设计

状态管理库的选择直接决定了应用的组织结构和代码质量。

### 2.1 响应式核心原理
响应式系统的核心是拦截对对象属性的访问与修改。

\`\`\`javascript
// 一个极简的 Proxy 响应式系统
const reactive = (target) => {
  return new Proxy(target, {
    get(target, key, receiver) {
      console.log(\`读取属性: \${key}\`);
      return Reflect.get(target, key, receiver);
    },
    set(target, key, value, receiver) {
      console.log(\`修改属性: \${key} = \${value}\`);
      return Reflect.set(target, key, value, receiver);
    }
  });
};
\`\`\`

### 2.2 Zustand 的渐进式集成
Zustand 以其极简的 API 设计和无需 Context 穿透的特性，成为 React 生态中的新宠。

---

## 3. 编辑器架构设计（以 TipTap/ProseMirror 为例）

Typora 式的所见即所得编辑器需要底层文档树的严格支撑。

### 3.1 树状结构与模型层
所有文档编辑的核心都是一颗带有严格 schema 约束的文档树：
* **Document**
  * **Heading 1**: 现代前景架构
  * **Paragraph**: 本文讨论...
  * **Code Block**: JS / TS 代码

### 3.2 节点（Nodes）与标记（Marks）
区分文档结构元素与文字修饰：
* **Nodes（节点）**：Heading, Blockquote, ListItem, Image。
* **Marks（标记）**：Bold, Italic, Link, Highlight, Code。

### 3.3 目录大纲（Outline）动态提取算法
我们通过深度优先遍历文档树（或使用正则表达式解析 markdown 字符串）来提取 Heading。

---

## 4. 目录大纲的树状组织与渲染

仅仅获取扁平的标题数组是不够的，如果能把大纲构建为具有父子关系的树形结构，就能展现出分层折叠与缩进的效果。

### 4.1 扁平大纲转树形（Node Tree Construction）
我们要把形如 \`[h1, h2, h2, h3]\` 的结构转换为可折叠的树形节点。

### 4.2 递归组件渲染
利用 React 进行递归，当节点包含子标题时，可提供下三角或者右三角进行折叠或展开。

---

## 5. 多终端同步与冲突管理

构建协同办公与文章编辑平台时，解决不同设备时间的竞态条件十分关键。

### 5.1 最终一致性 (Eventual Consistency)
通过事件总线或者后端接口对增量修改进行日志记录（Operation Log）。

### 5.2 离线暂存队列 (Offline Outbox Pattern)
在设备处于无网状态时，将所有更新动作推入 IndexedDB 中的 "离线出件箱"。

---

## 6. 全栈落地与性能调优总结

本章汇总了一些实用的调优小贴士：
* **按需加载目录**：对于过长的文章（如 10w+ 字），不应一次性挂载所有节点的 DOM。
* **Intersection Observer 开销控制**：监听 Heading 节点可见性时，配合防抖以获得顺滑滚动反馈。
* **主题调准**：保持系统的一致性，使用一贯的暗色系或亮色系，避免生硬的主题撕裂。

在结束前，请利用右侧标签工具，将您需要的常用小代码片段或提醒直接拖入正文。感谢阅读本篇指南！`;

  const newBlog: Blog = {
    id: newId,
    title: '📖 大纲测试：高级前端架构同步指南',
    date: new Date().toISOString().split('T')[0],
    folderId: activeFolderId.value === 'f_all' ? 'f1' : activeFolderId.value,
    content: longContent,
    status: 'Published'
  };
  store.addBlog(newBlog);
  newlyCreatedUnsavedIds.value = [...newlyCreatedUnsavedIds.value, newId];
}

function handleContentChange(e: Event) {
  const val = (e.target as HTMLTextAreaElement).value;
  if (activeBlog.value) {
    store.updateBlog(activeBlog.value.id, { content: val });
  }
}

function handleDragStart(event: DragEvent, content: string) {
  event.dataTransfer?.setData('text/plain', content);
}

function handleDrop(e: DragEvent) {
  e.preventDefault();
  const content = e.dataTransfer?.getData('text/plain');
  if (!content || !activeBlog.value) return;
  const textarea = e.currentTarget as HTMLTextAreaElement;
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const currentVal = textarea.value;
  const newVal = currentVal.substring(0, start) + '\n' + content + '\n' + currentVal.substring(end);
  store.updateBlog(activeBlog.value.id, { content: newVal });
  setTimeout(() => {
    textarea.selectionStart = textarea.selectionEnd = start + content.length + 2;
    textarea.focus();
  }, 0);
}

// ---- Tab Close ----
function handleCloseTabClick(tabId: string) {
  const isNewUnsaved = newlyCreatedUnsavedIds.value.includes(tabId);
  const tabBlog = store.blogs.find(b => b.id === tabId);
  const hasContent = tabBlog && tabBlog.content.trim() !== '';
  if (isNewUnsaved) {
    if (hasContent) {
      tabIdToClose.value = tabId;
      tabCloseConfirmOpen.value = true;
    } else {
      store.deleteBlog(tabId);
      store.closeBlogTab(tabId);
      newlyCreatedUnsavedIds.value = newlyCreatedUnsavedIds.value.filter(id => id !== tabId);
    }
  } else {
    store.closeBlogTab(tabId);
  }
}

function handleConfirmCloseTab() {
  if (tabIdToClose.value) {
    store.deleteBlog(tabIdToClose.value);
    store.closeBlogTab(tabIdToClose.value);
    newlyCreatedUnsavedIds.value = newlyCreatedUnsavedIds.value.filter(id => id !== tabIdToClose.value);
    tabIdToClose.value = null;
  }
  tabCloseConfirmOpen.value = false;
}

function handleSaveAndCloseTab() {
  if (tabIdToClose.value) {
    const blogToClose = store.blogs.find(b => b.id === tabIdToClose.value);
    if (blogToClose) {
      store.updateBlog(blogToClose.id, { status: 'Draft' });
    }
    store.closeBlogTab(tabIdToClose.value);
    newlyCreatedUnsavedIds.value = newlyCreatedUnsavedIds.value.filter(id => id !== tabIdToClose.value);
    tabIdToClose.value = null;
  }
  tabCloseConfirmOpen.value = false;
}

// ---- Save / Publish ----
function executeSaveDraft() {
  if (!activeBlog.value) return;
  store.updateBlog(activeBlog.value.id, { status: 'Draft' });
  isSaved.value = true;
  newlyCreatedUnsavedIds.value = newlyCreatedUnsavedIds.value.filter(id => id !== activeBlog.value!.id);
  setTimeout(() => { isSaved.value = false; }, 1500);
}

function executePublish() {
  if (!activeBlog.value) return;
  store.updateBlog(activeBlog.value.id, { status: 'Published' });
  isPublished.value = true;
  newlyCreatedUnsavedIds.value = newlyCreatedUnsavedIds.value.filter(id => id !== activeBlog.value!.id);
  setTimeout(() => { isPublished.value = false; }, 1500);
}

function triggerSaveDraft() {
  if (!activeBlog.value) return;
  const hasNoTitle = !activeBlog.value.title || activeBlog.value.title.trim() === '' || activeBlog.value.title.trim() === '未命名文章';
  saveActionType.value = 'draft';
  if (hasNoTitle) {
    customTitle.value = activeBlog.value.title === '未命名文章' ? '' : activeBlog.value.title;
    titleError.value = '';
    titleModalOpen.value = true;
  } else {
    confirmModalOpen.value = true;
  }
}

function triggerPublish() {
  if (!activeBlog.value) return;
  const hasNoTitle = !activeBlog.value.title || activeBlog.value.title.trim() === '' || activeBlog.value.title.trim() === '未命名文章';
  saveActionType.value = 'publish';
  if (hasNoTitle) {
    customTitle.value = activeBlog.value.title === '未命名文章' ? '' : activeBlog.value.title;
    titleError.value = '';
    titleModalOpen.value = true;
  } else {
    confirmModalOpen.value = true;
  }
}

function handleTitleSubmit() {
  if (!customTitle.value.trim()) {
    titleError.value = '请输入合法的文章标题';
    return;
  }
  if (!activeBlog.value) return;
  store.updateBlog(activeBlog.value.id, { title: customTitle.value.trim() });
  titleModalOpen.value = false;
  confirmModalOpen.value = true;
}

function executeConfirmAction() {
  if (saveActionType.value === 'publish') executePublish();
  else executeSaveDraft();
  confirmModalOpen.value = false;
  saveActionType.value = null;
}

// ---- Tag Extraction ----
function handleExtractTag() {
  let selectedText = '';
  let selectedTextMarkdown = '';
  if (editor.value && viewMode.value !== 'edit') {
    const { from, to } = editor.value.state.selection;
    if (from !== to) {
      const serializer = (editor.value.storage as any).markdown?.serializer;
      if (serializer) {
        try {
          const slice = editor.value.state.selection.content();
          selectedTextMarkdown = serializer.serialize(slice.content).trim();
        } catch (e) {
          console.error("Failed to serialize selection to markdown:", e);
        }
      }
      selectedText = editor.value.state.doc.textBetween(from, to, ' ').trim();
    }
  }
  const selection = window.getSelection();
  if (!selectedText && selection && selection.toString()) {
    selectedText = selection.toString().trim();
  }
  if (!selectedText && textareaRef.value && viewMode.value === 'edit') {
    const textarea = textareaRef.value;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    selectedText = textarea.value.substring(start, end).trim();
  }
  const finalContent = selectedTextMarkdown || selectedText;
  originalContentRef.value = finalContent;
  extractTitle.value = '';
  extractContent.value = finalContent;
  extractFolderId.value = activeTagFolderId.value !== 'f_all' ? activeTagFolderId.value : (tagStore.tagFolders.find(tf => tf.id !== 'f_all')?.id || 'f_all');
  if (finalContent.startsWith('```') && finalContent.endsWith('```')) {
    extractType.value = 'code';
  } else {
    extractType.value = 'markdown';
  }
  extractWidth.value = 'col-span-1';
  validationError.value = '';
  extractModalOpen.value = true;
}

function onExtractTypeChange() {
  if (extractType.value === 'text') {
    extractContent.value = stripMarkdown(originalContentRef.value);
  } else {
    extractContent.value = originalContentRef.value;
  }
}

function confirmExtractTag() {
  if (!extractTitle.value.trim()) { validationError.value = '请输入标签标题！'; return; }
  if (!extractContent.value.trim()) { validationError.value = '截取的内容不能为空！'; return; }
  const newTag: TagInfo = {
    id: 't_' + Date.now(),
    title: extractTitle.value.trim(),
    content: extractContent.value,
    type: extractType.value,
    width: extractWidth.value,
    folderId: extractFolderId.value === 'f_all' ? undefined : extractFolderId.value
  };
  tagStore.addTag(newTag);
  extractModalOpen.value = false;
}

// ---- Outline ----
function toggleHeadingCollapse(headingKey: string) {
  const next = { ...collapsedHeadings.value, [headingKey]: !collapsedHeadings.value[headingKey] };
  localStorage.setItem('blog_collapsed_headings', JSON.stringify(next));
  collapsedHeadings.value = next;
}

function scrollEditorToHeading(node: OutlineNode) {
  activeHeadingId.value = node.id;
  const editorEl = document.querySelector('.ProseMirror');
  const previewEl = document.querySelector('.markdown-body');
  const textareaEl = textareaRef.value;
  const findAndScroll = (container: Element | null): boolean => {
    if (!container) return false;
    const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
    for (let i = 0; i < headings.length; i++) {
      const h = headings[i] as HTMLElement;
      if (matchTitle(h.textContent || '', node.title)) {
        const scrollContainer = document.getElementById('editor-container');
        if (scrollContainer) {
          const containerRect = scrollContainer.getBoundingClientRect();
          const hRect = h.getBoundingClientRect();
          const targetScrollTop = scrollContainer.scrollTop + (hRect.top - containerRect.top) - 24;
          scrollContainer.scrollTo({ top: Math.max(0, targetScrollTop), behavior: 'smooth' });
        } else {
          h.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return true;
      }
    }
    return false;
  };
  if (viewMode.value === 'edit' && textareaEl) {
    const idx = textareaEl.value.indexOf(node.title);
    if (idx !== -1) {
      textareaEl.focus();
      textareaEl.setSelectionRange(idx, idx + node.title.length);
      const textBefore = textareaEl.value.substring(0, idx);
      const linesBefore = textBefore.split('\n').length;
      const totalLines = textareaEl.value.split('\n').length;
      const scrollRange = textareaEl.scrollHeight - textareaEl.clientHeight;
      if (scrollRange > 0) {
        const targetScroll = (linesBefore / totalLines) * textareaEl.scrollHeight - 24;
        textareaEl.scrollTo({ top: Math.max(0, targetScroll), behavior: 'smooth' });
      }
    }
  } else {
    if (findAndScroll(editorEl)) return;
    findAndScroll(previewEl);
  }
}

// ---- Intersection Observer for Outline ----
function setupOutlineObserver() {
  const container = document.querySelector('.ProseMirror') || document.querySelector('.markdown-body');
  if (!container) return;
  const scrollContainer = document.getElementById('editor-container');
  const observer = new IntersectionObserver(
    (entries) => {
      const visibleHeadingEntries = entries.filter(entry => entry.isIntersecting);
      if (visibleHeadingEntries.length > 0) {
        const closest = visibleHeadingEntries.sort((a, b) => {
          return Math.abs(a.boundingClientRect.top - 120) - Math.abs(b.boundingClientRect.top - 120);
        })[0];
        if (closest) {
          const text = closest.target.textContent?.trim();
          if (text) {
            const match = outline.value.find(h => matchTitle(text, h.title));
            if (match) activeHeadingId.value = match.id;
          }
        }
      }
    },
    { root: scrollContainer || null, rootMargin: '-40px 0px -60% 0px', threshold: [0, 0.5, 1.0] }
  );
  const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
  headings.forEach(h => observer.observe(h));
  return observer;
}

let outlineObserver: IntersectionObserver | undefined;

watch([outline, viewMode, () => store.activeBlogId], () => {
  outlineObserver?.disconnect();
  setTimeout(() => {
    outlineObserver = setupOutlineObserver();
  }, 300);
});

watch(activeHeadingId, () => {
  if (activeHeadingId.value) {
    const el = document.getElementById(`outline-item-${activeHeadingId.value}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
});

// ---- Resize ---- (handled by useResize composable)

onMounted(() => {
  setTimeout(() => { outlineObserver = setupOutlineObserver(); }, 500);
});

onUnmounted(() => {
  outlineObserver?.disconnect();
});

// ---- Editor Container Click ----
function onEditorContainerClick(e: MouseEvent) {
  const target = e.target as HTMLElement;
  if (target && target.tagName === 'IMG') {
    const src = target.getAttribute('src');
    if (src) { previewImgUrl.value = src; return; }
  }
  editor.value?.commands.focus();
}

function onEditorSheetClick(e: MouseEvent) {
  const target = e.target as HTMLElement;
  if (target && target.tagName === 'IMG') {
    const src = target.getAttribute('src');
    if (src) { previewImgUrl.value = src; return; }
  }
  e.stopPropagation();
  editor.value?.commands.focus();
}
</script>
