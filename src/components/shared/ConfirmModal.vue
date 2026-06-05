<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999]"
      @click.stop
    >
      <div class="bg-[#121214] border border-[#27272a] rounded-lg shadow-2xl p-6 w-full max-w-sm" @click.stop>
        <h3 class="text-lg font-semibold text-[#fafafa] mb-2">{{ title }}</h3>
        <p class="text-sm text-[#a1a1aa] mb-6">{{ message }}</p>
        <div class="flex justify-end gap-3">
          <button
            @click="$emit('cancel')"
            class="px-4 py-2 text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors"
          >{{ cancelText }}</button>
          <button
            @click="$emit('confirm')"
            class="px-4 py-2 text-sm bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 rounded-md transition-colors font-medium"
          >{{ confirmText }}</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
defineProps<{
  open: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}>();

defineEmits<{
  confirm: [];
  cancel: [];
}>();
</script>
