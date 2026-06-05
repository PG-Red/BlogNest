<template>
  <div class="flex h-screen w-full bg-[#09090b] text-[#fafafa] font-sans overflow-hidden">
    <Sidebar />
    <main class="flex-1 h-full overflow-hidden flex flex-col bg-[#09090b]">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts">
import Sidebar from './Sidebar.vue';
</script>
