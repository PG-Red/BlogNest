<template>
  <NodeViewWrapper class="my-6 p-5 bg-[#141416] border border-[#27272a] rounded-lg select-none">
    <div class="text-[10px] uppercase tracking-wider text-zinc-500 font-bold mb-3 select-none">📖 自动生成目录 (TOC)</div>
    <div v-if="headings.length === 0" class="text-xs text-zinc-500 italic">
      在此输入并格式化文章标题（如 # 标题），此处将自动生成大纲导航
    </div>
    <ul v-else class="space-y-2 m-0 p-0 text-xs">
      <li
        v-for="(h, i) in headings"
        :key="i"
        :style="{ paddingLeft: `${(h.level - 1) * 16}px` }"
        class="list-none flex items-center gap-1.5"
      >
        <span class="text-emerald-500 select-none">›</span>
        <button
          @click="scrollToHeading(h.text)"
          class="text-emerald-400 hover:text-emerald-300 hover:underline text-left cursor-pointer transition-colors"
        >
          {{ h.text }}
        </button>
      </li>
    </ul>
  </NodeViewWrapper>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { NodeViewWrapper } from '@tiptap/vue-3';

const props = defineProps<{
  editor: any;
}>();

const headings = ref<{ id: string; text: string; level: number }[]>([]);

function updateHeadings() {
  if (!props.editor) return;
  const items: typeof headings.value = [];
  props.editor.state.doc.descendants((node: any, pos: number) => {
    if (node.type.name === 'heading') {
      items.push({
        id: `toc-heading-${pos}`,
        text: node.textContent,
        level: node.attrs.level,
      });
    }
  });
  headings.value = items;
}

let updateHandler: (() => void) | null = null;

onMounted(() => {
  updateHeadings();
  updateHandler = updateHeadings;
  props.editor?.on('update', updateHeadings);
});

onUnmounted(() => {
  if (updateHandler) {
    props.editor?.off('update', updateHandler);
  }
});

function scrollToHeading(text: string) {
  const slug = text.toLowerCase().replace(/\s+/g, '-');
  const elements = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
  const targetElement = elements.find(el => {
    const elText = el.textContent?.trim() || '';
    return elText === text || elText.toLowerCase().replace(/\s+/g, '-') === slug;
  });

  if (targetElement) {
    targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
</script>
