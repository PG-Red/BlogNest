<template>
  <NodeViewWrapper class="code-block my-5 select-all relative group/code bg-[#141416] border border-[#27272a] rounded-lg overflow-hidden">
    <div class="flex justify-between items-center bg-[#18181b] px-4 py-1.5 border-b border-[#27272a] select-none text-[10px] text-zinc-500 font-mono">
      <select
        :value="node.attrs.language || 'text'"
        @change="(e) => updateAttributes({ language: (e.target as HTMLSelectElement).value })"
        class="bg-transparent border-none text-[10px] text-zinc-400 font-medium font-mono uppercase focus:ring-0 cursor-pointer outline-none p-0 focus:outline-none"
      >
        <option
          v-for="lang in languages"
          :key="lang"
          :value="lang"
          class="bg-[#121214] text-zinc-300 uppercase text-[10px]"
        >
          {{ lang }}
        </option>
      </select>
      <button
        @click="handleCopy"
        class="text-zinc-500 hover:text-white transition-all text-[9px] bg-[#27272a] hover:bg-[#3f3f46] px-2 py-0.5 rounded border border-[#3f3f46] font-sans hover:border-[#52525b]"
      >
        {{ isCopied ? '已复制 ✔' : '复制代码' }}
      </button>
    </div>
    <pre class="bg-[#0c0c0e]/40 p-4 overflow-x-auto text-[13.5px] font-mono leading-relaxed text-[#f4f4f5] m-0 border-none">
      <NodeViewContent as="code" :class="`language-${node.attrs.language || 'text'} whitespace-pre`" />
    </pre>
  </NodeViewWrapper>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { NodeViewWrapper, NodeViewContent } from '@tiptap/vue-3';

const props = defineProps<{
  node: any;
  updateAttributes: (attrs: Record<string, any>) => void;
  extension: any;
  editor: any;
  selected: boolean;
  deleteNode: () => void;
}>();

const isCopied = ref(false);

const languages = [
  'javascript', 'typescript', 'python', 'java', 'cpp', 'go', 'rust',
  'html', 'css', 'scss', 'json', 'bash', 'vue', 'markdown', 'text'
];

function handleCopy() {
  navigator.clipboard.writeText(props.node.textContent || '');
  isCopied.value = true;
  setTimeout(() => { isCopied.value = false; }, 2000);
}
</script>
