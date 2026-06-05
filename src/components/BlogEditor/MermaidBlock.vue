<template>
  <NodeViewWrapper class="my-6 block select-all">
    <div v-if="isEditing || selected" class="bg-[#18181b] border border-[#27272a] rounded-lg p-4 font-mono text-sm shadow-xl relative z-10">
      <div class="text-[10px] uppercase font-bold tracking-wider text-zinc-500 mb-2 select-none">📊 Mermaid 流程图块</div>
      <textarea
        :value="tempCode"
        @input="onInput"
        @blur="isEditing = false"
        placeholder="输入 Mermaid 代码，如：&#10;graph TD&#10;  A --> B"
        class="w-full bg-[#09090b] border border-[#27272a] rounded p-2.5 text-emerald-300 font-mono text-xs focus:outline-none focus:border-[#3f3f46] resize-y min-h-[140px]"
        rows="5"
        autofocus
      />
      <div v-if="errorMsg" class="text-xs text-red-400 mt-2 p-2 bg-red-950/20 border border-red-900/40 rounded font-mono">
        {{ errorMsg }}
      </div>
      <div class="flex justify-between items-center mt-2 text-[10px] text-zinc-500">
        <span>图表将实时随你输入并在失焦时生成</span>
        <button
          @click="isEditing = false"
          class="px-2.5 py-0.5 bg-[#27272a] hover:bg-[#3f3f46] text-white rounded border border-[#3f3f46] transition-all"
        >完成预览</button>
      </div>
    </div>
    <div
      v-else
      @click.stop="isEditing = true"
      class="cursor-pointer hover:bg-zinc-800/10 p-5 border border-[#27272a] hover:border-[#3f3f46] rounded-lg transition-all flex flex-col items-center bg-[#0d0d0f]/50 py-6"
    >
      <div v-if="mermaidSvg" class="overflow-x-auto w-full flex justify-center py-2 select-none" v-html="mermaidSvg" />
      <div v-else-if="errorMsg" class="text-xs text-red-400 font-mono p-4 bg-red-950/10 border border-red-900/20 rounded w-full">
        {{ errorMsg }}
      </div>
      <div v-else class="text-xs text-zinc-500 italic py-6 select-none animate-pulse">正在渲染流程图...</div>
    </div>
  </NodeViewWrapper>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { NodeViewWrapper } from '@tiptap/vue-3';
import mermaid from 'mermaid';

const props = defineProps<{
  node: any;
  updateAttributes: (attrs: Record<string, any>) => void;
  selected: boolean;
}>();

const isEditing = ref(false);
const tempCode = ref(props.node.attrs.code || '');
const mermaidSvg = ref('');
const errorMsg = ref('');

watch(() => props.node.attrs.code, (val) => {
  tempCode.value = val || '';
  renderDiagram();
});

onMounted(() => {
  renderDiagram();
});

async function renderDiagram() {
  if (!tempCode.value) return;
  const id = `mermaid-svg-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  try {
    const { svg } = await mermaid.render(id, tempCode.value);
    mermaidSvg.value = svg;
    errorMsg.value = '';
  } catch (err: any) {
    errorMsg.value = err?.message || 'Mermaid 绘图语法错误';
    mermaidSvg.value = '';
    const badElement = document.getElementById(`d${id}`);
    if (badElement) badElement.remove();
  }
}

function onInput(e: Event) {
  const val = (e.target as HTMLTextAreaElement).value;
  tempCode.value = val;
  props.updateAttributes({ code: val });
}
</script>
