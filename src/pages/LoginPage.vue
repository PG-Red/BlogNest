<template>
  <div class="min-h-screen w-full bg-[#09090b] flex items-center justify-center p-6 text-[#fafafa] font-sans relative overflow-hidden">
    <!-- Absolute Decorative Grid Background -->
    <div class="absolute inset-0 bg-[linear-gradient(to_right,#1f1f23_1px,transparent_1px),linear-gradient(to_bottom,#1f1f23_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-[0.25]" />

    <div class="w-full max-w-md bg-[#121214] border border-[#27272a] rounded-2xl p-8 shadow-2xl relative z-10 transition-all duration-300 overflow-hidden">

      <!-- Logo and Brand Header -->
      <div class="flex flex-col items-center mb-8">
        <div class="h-12 w-12 bg-[#1c1c1f] text-[#fafafa] rounded-xl flex items-center justify-center shadow-lg border border-[#27272a] mb-3">
          <Hexagon class="w-6 h-6 text-[#fafafa] fill-[#fafafa]" />
        </div>
        <h2 class="text-2xl font-bold tracking-tight font-display text-white">BlogNest</h2>
        <p class="text-xs text-[#a1a1aa] mt-1">Keep recording, keep thinking.</p>
      </div>

      <!-- Tab selection -->
      <div class="flex bg-[#1c1c1f] rounded-lg p-1 gap-1 mb-6 border border-[#27272a]">
        <button
          @click="switchTab('login')"
          class="flex-1 text-center py-2 rounded-md text-xs font-semibold transition-all cursor-pointer"
          :class="activeTab === 'login' ? 'bg-[#27272a] text-white shadow-sm' : 'text-[#a1a1aa] hover:text-white'"
          id="login-tab-btn"
        >
          现在登录
        </button>
        <button
          @click="switchTab('register')"
          class="flex-1 text-center py-2 rounded-md text-xs font-semibold transition-all cursor-pointer"
          :class="activeTab === 'register' ? 'bg-[#27272a] text-white shadow-sm' : 'text-[#a1a1aa] hover:text-white'"
          id="register-tab-btn"
        >
          注册新账号
        </button>
      </div>

      <!-- Messaging Area -->
      <div class="space-y-2 mb-5">
        <div v-if="error" class="flex items-center gap-2 bg-red-950/40 border border-red-900/50 text-red-200 text-xs py-2.5 px-3.5 rounded-lg animate-in fade-in duration-200">
          <AlertCircle class="w-4 h-4 text-red-400 shrink-0" />
          <span>{{ error }}</span>
        </div>
        <div v-if="success" class="flex items-center gap-2 bg-emerald-950/40 border border-emerald-900/50 text-emerald-200 text-xs py-2.5 px-3.5 rounded-lg animate-in fade-in duration-200">
          <CheckCircle2 class="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{{ success }}</span>
        </div>
      </div>

      <form @submit.prevent="handleSubmit">
        <div class="space-y-4">
          <div>
            <label class="block text-[10px] uppercase tracking-wider text-[#a1a1aa] font-semibold mb-1.5">
              用户名 <span class="text-red-500">*</span>
            </label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#71717a]">
                <User class="w-4 h-4" />
              </span>
              <input
                v-model="username"
                type="text"
                placeholder="请输入用户名"
                required
                class="w-full bg-[#1c1c1f] text-[#fafafa] text-sm rounded-lg pl-10 pr-4 py-2.5 outline-none border border-[#27272a] focus:border-[#3f3f46] transition-all placeholder-[#52525b]"
              />
            </div>
          </div>

          <div v-if="activeTab === 'register'" class="animate-in fade-in duration-200">
            <label class="block text-[10px] uppercase tracking-wider text-[#a1a1aa] font-semibold mb-1.5 mt-1">
              昵称 (可选)
            </label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#71717a]">
                <Mail class="w-4 h-4" />
              </span>
              <input
                v-model="nickname"
                type="text"
                placeholder="给自己起个好听的名字"
                class="w-full bg-[#1c1c1f] text-[#fafafa] text-sm rounded-lg pl-10 pr-4 py-2.5 outline-none border border-[#27272a] focus:border-[#3f3f46] transition-all placeholder-[#52525b]"
              />
            </div>
          </div>

          <div>
            <label class="block text-[10px] uppercase tracking-wider text-[#a1a1aa] font-semibold mb-1.5">
              密码 <span class="text-red-500">*</span>
            </label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#71717a]">
                <Lock class="w-4 h-4" />
              </span>
              <input
                v-model="password"
                type="password"
                :placeholder="activeTab === 'register' ? '请设置至少 6 位密码' : '请输入密码'"
                required
                class="w-full bg-[#1c1c1f] text-[#fafafa] text-sm rounded-lg pl-10 pr-4 py-2.5 outline-none border border-[#27272a] focus:border-[#3f3f46] transition-all placeholder-[#52525b]"
              />
            </div>
          </div>

          <button
            type="submit"
            :disabled="isLoading"
            class="w-full mt-2 flex items-center justify-center gap-2 bg-[#fafafa] text-black font-semibold text-xs py-3 rounded-lg hover:bg-zinc-200 transition-all shadow-md focus:outline-none focus:ring-1 focus:ring-zinc-400 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <span v-if="isLoading" class="flex items-center gap-2">
              <svg class="animate-spin h-4 w-4 text-black" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              请稍候...
            </span>
            <template v-else>
              <span>{{ activeTab === 'login' ? '确定登录' : '立即注册' }}</span>
              <ChevronRight class="w-4 h-4" />
            </template>
          </button>
        </div>
      </form>

      <div v-if="activeTab === 'login'" class="mt-6 text-center">
        <span class="text-xs text-[#71717a]">
          没有账号？
          <button
            @click="switchTab('register')"
            class="text-white hover:underline focus:outline-none ml-1 font-semibold cursor-pointer"
          >
            立即注册
          </button>
        </span>
      </div>

      <!-- Demo Credentials Tip for easy testing -->
      <div class="mt-8 pt-4 border-t border-[#27272a]/40 text-center">
        <p class="text-[11px] text-[#71717a]">
          测试体验账号：<span class="text-zinc-400 font-mono">admin</span> / 密码：<span class="text-zinc-400 font-mono">admin</span>
        </p>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { Hexagon, User, Lock, Mail, ChevronRight, AlertCircle, CheckCircle2 } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/auth';

const store = useAuthStore();
const router = useRouter();

const activeTab = ref<'login' | 'register'>('login');
const username = ref('');
const password = ref('');
const nickname = ref('');

const error = ref<string | null>(null);
const success = ref<string | null>(null);
const isLoading = ref(false);

function switchTab(tab: 'login' | 'register') {
  activeTab.value = tab;
  error.value = null;
  success.value = null;
}

function handleSubmit() {
  error.value = null;
  success.value = null;

  if (!username.value.trim() || !password.value.trim()) {
    error.value = '请填写所有必填字段';
    return;
  }

  isLoading.value = true;

  setTimeout(() => {
    if (activeTab.value === 'login') {
      const successLogin = store.login(username.value, password.value);
      if (successLogin) {
        success.value = '登录成功！正在跳转...';
        setTimeout(() => {
          router.push('/');
        }, 800);
      } else {
        error.value = '用户名或密码错误，请重试';
        isLoading.value = false;
      }
    } else {
      if (password.value.length < 6) {
        error.value = '密码长度不能小于 6 位';
        isLoading.value = false;
        return;
      }

      const successReg = store.register(username.value, password.value, nickname.value);
      if (successReg) {
        success.value = '注册成功！正在为您自动登录...';
        setTimeout(() => {
          store.login(username.value, password.value);
          router.push('/');
        }, 1200);
      } else {
        error.value = '该用户名已被注册，请尝试其他名称';
        isLoading.value = false;
      }
    }
  }, 600);
}
</script>
