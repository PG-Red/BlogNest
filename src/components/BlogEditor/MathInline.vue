<template>
  <NodeViewWrapper class="inline-block mx-1 align-baseline select-all">
    <span v-if="isEditing || selected" class="inline-flex items-center bg-[#1c1c1f] border border-[#27272a] px-1.5 py-0.5 rounded text-xs text-white">
      <span class="text-zinc-600 mr-1 select-none font-mono">$</span>
      <input
        type="text"
        :value="tempFormula"
        @input="onInput"
        @blur="isEditing = false"
        @keydown.enter="isEditing = false"
        class="bg-transparent border-none outline-none p-0 focus:ring-0 text-xs text-emerald-300 font-mono"
        :style="{ width: `${Math.max(tempFormula.length * 8, 40)}px` }"
        autofocus
      />
      <span class="text-zinc-600 ml-1 select-none font-mono">$</span>
    </span>
    <span
      v-else
      @click.stop="isEditing = true"
      class="cursor-pointer hover:bg-zinc-800/40 border-b border-dashed border-emerald-500/40 px-1 py-0.5 rounded transition-colors"
      v-html="renderedFormula"
    />
  </NodeViewWrapper>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { NodeViewWrapper } from '@tiptap/vue-3';
import katex from 'katex';

const props = defineProps<{
  node: any;
  updateAttributes: (attrs: Record<string, any>) => void;
  selected: boolean;
}>();

const isEditing = ref(false);
const tempFormula = ref(props.node.attrs.formula || '');

watch(() => props.node.attrs.formula, (val) => {
  tempFormula.value = val || '';
});

const renderedFormula = computed(() => {
  try {
    return katex.renderToString(tempFormula.value || 'E=mc^2', { throwOnError: false, displayMode: false });
  } catch {
    return `<span class="text-red-400 font-mono text-xs">${tempFormula.value}</span>`;
  }
});

function onInput(e: Event) {
  const val = (e.target as HTMLInputElement).value;
  tempFormula.value = val;
  props.updateAttributes({ formula: val });
}
</script>
