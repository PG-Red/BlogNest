<template>
  <div class="flex h-full w-full bg-[#09090b]">
    <!-- Left Sidebar -->
    <div class="w-[338px] pl-8 pr-6 pb-6 pt-6 flex flex-col border-r border-[#27272a] h-full overflow-hidden bg-[#121214] shrink-0">
      <div class="flex items-center gap-4 mb-8">
        <div class="h-8 w-8 bg-[#27272a] text-[#fafafa] rounded-md items-center justify-center flex">
          <User class="w-4 h-4" />
        </div>
        <h1 class="text-xl font-bold tracking-tighter text-[#fafafa] font-display">个人中心</h1>
      </div>

      <h3 class="text-[10px] font-bold uppercase tracking-widest text-[#71717a] mb-4">
        设置菜单
      </h3>
      <div class="space-y-1 mb-8">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="activeTab = tab.id"
          class="w-full text-left px-3 py-2 rounded-md text-sm transition-all flex items-center gap-2"
          :class="activeTab === tab.id ? 'bg-[#27272a] text-white' : 'text-[#a1a1aa] hover:bg-[#1c1c1f]'"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <div class="flex-1 overflow-y-auto p-12 bg-[#09090b]">
      <div class="max-w-2xl">
        <!-- Basic Info Tab -->
        <div v-if="activeTab === 'basic'" class="space-y-6">
          <h2 class="text-lg font-semibold mb-6 pb-4 border-b border-[#27272a] text-[#fafafa]">基本信息</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs uppercase tracking-wider text-[#a1a1aa] mb-1.5">昵称</label>
              <input
                v-model="store.userInfo.nickname"
                type="text"
                class="w-full bg-[#1c1c1f] text-[#fafafa] text-sm rounded-md px-4 py-2 focus:outline-none focus:border-[#3f3f46] border border-[#27272a] transition-all"
              />
            </div>
            <div>
              <label class="block text-xs uppercase tracking-wider text-[#a1a1aa] mb-1.5">个人签名</label>
              <textarea
                v-model="store.userInfo.bio"
                rows="3"
                class="w-full bg-[#1c1c1f] text-[#fafafa] text-sm rounded-md px-4 py-2 focus:outline-none focus:border-[#3f3f46] border border-[#27272a] transition-all resize-none"
              />
            </div>
            <button class="mt-4 flex items-center gap-2 bg-white text-black px-4 py-2 rounded-md text-xs font-bold hover:bg-zinc-200 transition-colors">
              <Save class="w-4 h-4" /> 保存修改
            </button>
          </div>
        </div>

        <!-- Avatar Tab -->
        <div v-if="activeTab === 'avatar'" class="space-y-6">
          <h2 class="text-lg font-semibold mb-6 pb-4 border-b border-[#27272a] text-[#fafafa]">更换头像</h2>
          <div class="flex flex-col items-start gap-6">
            <div
              class="relative group cursor-pointer"
              @click="fileInputRef?.click()"
            >
              <div class="w-24 h-24 rounded-full border border-[#3f3f46] bg-[#27272a] flex items-center justify-center text-xl font-bold text-[#fafafa] overflow-hidden">
                <img v-if="store.userInfo.avatarUrl" :src="store.userInfo.avatarUrl" alt="Avatar" class="w-full h-full object-cover" />
                <template v-else>
                  {{ store.userInfo.nickname.substring(0, 2).toUpperCase() }}
                </template>
              </div>
              <div class="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera class="w-6 h-6 text-white" />
              </div>
            </div>
            <input
              type="file"
              accept="image/*"
              ref="fileInputRef"
              @change="handleFileChange"
              class="hidden"
            />
            <button
              @click="fileInputRef?.click()"
              class="bg-[#27272a] border border-[#3f3f46] px-4 py-2 rounded-md text-xs text-white font-medium hover:bg-[#3f3f46] transition-colors"
            >
              上传新头像
            </button>
          </div>
        </div>

        <!-- Password Tab -->
        <div v-if="activeTab === 'password'" class="space-y-6">
          <h2 class="text-lg font-semibold mb-6 pb-4 border-b border-[#27272a] text-[#fafafa]">更改密码</h2>
          <div class="space-y-4 max-w-md">
            <div>
              <label class="block text-xs uppercase tracking-wider text-[#a1a1aa] mb-1.5">当前密码</label>
              <input type="password" placeholder="••••••••" class="w-full bg-[#1c1c1f] text-[#fafafa] text-sm rounded-md px-4 py-2 focus:outline-none focus:border-[#3f3f46] border border-[#27272a] transition-all" />
            </div>
            <div>
              <label class="block text-xs uppercase tracking-wider text-[#a1a1aa] mb-1.5">新密码</label>
              <input type="password" placeholder="••••••••" class="w-full bg-[#1c1c1f] text-[#fafafa] text-sm rounded-md px-4 py-2 focus:outline-none focus:border-[#3f3f46] border border-[#27272a] transition-all" />
            </div>
            <div>
              <label class="block text-xs uppercase tracking-wider text-[#a1a1aa] mb-1.5">确认新密码</label>
              <input type="password" placeholder="••••••••" class="w-full bg-[#1c1c1f] text-[#fafafa] text-sm rounded-md px-4 py-2 focus:outline-none focus:border-[#3f3f46] border border-[#27272a] transition-all" />
            </div>
            <button class="mt-4 flex items-center gap-2 bg-white text-black px-4 py-2 rounded-md text-xs font-bold hover:bg-zinc-200 transition-colors">
              <Save class="w-4 h-4" /> 更新密码
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Cropper Modal -->
    <Teleport to="body">
      <div
        v-if="imageSrc"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      >
        <div class="bg-[#121214] rounded-lg border border-[#27272a] shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
          <div class="flex items-center justify-between p-4 border-b border-[#27272a]">
            <h3 class="font-semibold text-sm text-[#fafafa]">裁剪头像</h3>
            <button
              @click="handleCancelCrop"
              class="text-[#71717a] hover:text-[#fafafa] transition-colors"
            >
              <X class="w-5 h-5" />
            </button>
          </div>
          <div class="relative w-full h-80 bg-black">
            <Cropper
              :src="imageSrc"
              :stencil-props="{ aspectRatio: 1 }"
              :stencil-component="CircleStencil"
              @change="onCropChange"
            />
          </div>
          <div class="p-4 border-t border-[#27272a] flex gap-3 justify-end">
            <button
              @click="handleCancelCrop"
              class="px-4 py-2 rounded-md text-xs font-medium text-[#a1a1aa] hover:bg-[#27272a] transition-colors"
            >
              取消
            </button>
            <button
              @click="handleSaveCrop"
              class="px-4 py-2 rounded-md text-xs font-bold bg-white text-black hover:bg-zinc-200 transition-colors"
            >
              确认裁剪
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';
import { Camera, Save, User, X } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/auth';
import { Cropper, CircleStencil } from 'vue-advanced-cropper';
import 'vue-advanced-cropper/dist/style.css';
import getCroppedImg from '@/utils/cropImage';

const store = useAuthStore();

const activeTab = ref('basic');
const tabs = [
  { id: 'basic', label: '基本信息' },
  { id: 'avatar', label: '更换头像' },
  { id: 'password', label: '更改密码' },
];

const imageSrc = ref<string | null>(null);
const fileInputRef = useTemplateRef<HTMLInputElement>('fileInputRef');

// Cropper state
let currentCrop: { x: number; y: number; width: number; height: number } | null = null;

function onCropChange(payload: { coordinates: { left: number; top: number; width: number; height: number } }) {
  const { left, top, width, height } = payload.coordinates;
  currentCrop = { x: left, y: top, width, height };
}

function handleFileChange(e: Event) {
  const target = e.target as HTMLInputElement;
  if (target.files && target.files.length > 0) {
    const file = target.files[0];
    const reader = new FileReader();
    reader.addEventListener('load', () => {
      imageSrc.value = reader.result?.toString() || null;
    });
    reader.readAsDataURL(file);
  }
}

async function handleSaveCrop() {
  try {
    if (imageSrc.value && currentCrop) {
      const croppedImage = await getCroppedImg(imageSrc.value, currentCrop);
      if (croppedImage) {
        store.updateUserInfo({ avatarUrl: croppedImage });
        imageSrc.value = null;
      }
    }
  } catch (e) {
    console.error(e);
  }
}

function handleCancelCrop() {
  imageSrc.value = null;
  if (fileInputRef.value) {
    fileInputRef.value.value = '';
  }
}
</script>
