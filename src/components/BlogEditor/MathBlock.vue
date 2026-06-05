<template>
  <NodeViewWrapper class="my-6 block select-all">
    <div v-if="isEditing || selected" class="bg-[#18181b] border border-[#27272a] rounded-lg p-4 font-mono text-sm shadow-xl relative z-10">
      <div class="text-[10px] uppercase font-bold tracking-wider text-zinc-500 mb-2 select-none">🧮 数学公式块 (KaTeX)</div>
      <textarea
        :value="tempFormula"
        @input="onInput"
        @blur="isEditing = false"
        placeholder="输入 LaTeX 公式..."
        class="w-full bg-[#09090b] border border-[#27272a] rounded p-2.5 text-emerald-300 font-mono text-sm focus:outline-none focus:border-[#3f3f46] resize-y min-h-[80px]"
        rows="3"
        autofocus
      />
      <div class="flex justify-between items-center mt-2 text-[10px] text-zinc-500">
        <span>支持多行 LaTeX 数学写法</span>
        <button
          @click="isEditing = false"
          class="px-2.5 py-0.5 bg-[#27272a] hover:bg-[#3f3f46] text-white rounded border border-[#3f3f46] transition-all"
        >完成预览</button>
      </div>
    </div>
    <div
      v-else
      @click.stop="isEditing = true"
      class="cursor-pointer hover:bg-zinc-800/10 p-4 border border-transparent hover:border-zinc-800/15 rounded-lg transition-all flex justify-center text-white overflow-x-auto"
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
    return katex.renderToString(tempFormula.value || 'x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}', { throwOnError: false, displayMode: true });
  } catch {
    return `<div class="text-red-400 font-mono text-center py-2 text-xs">${tempFormula.value}</div>`;
  }
});

function onInput(e: Event) {
  const val = (e.target as HTMLTextAreaElement).value;
  tempFormula.value = val;
  props.updateAttributes({ formula: val });
}
</script>
