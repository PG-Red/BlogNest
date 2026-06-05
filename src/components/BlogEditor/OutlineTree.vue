<template>
  <div class="flex flex-col">
    <div
      v-for="(node, index) in nodes"
      :key="node.id"
      class="flex flex-col"
    >
      <div
        @click="handleSelect(node)"
        :id="`outline-item-${node.id}`"
        class="group flex items-center gap-2 py-1.5 px-3 rounded-[8px] text-xs cursor-pointer select-none relative transition-all duration-200 hover:bg-white/[0.04]"
        :class="isActive(node) ? 'font-semibold text-white!' : ''"
        style="transition: 0.2s ease;"
      >
        <!-- Visual Tree connecting lines -->
        <div v-if="parentHasNextSibling.length > 0" class="flex items-center shrink-0 font-mono text-[#27272a] select-none tracking-tight leading-none h-4">
          <span
            v-for="(hasNext, dIdx) in parentHasNextSibling.slice(0, -1)"
            :key="dIdx"
            class="inline-block w-4 h-full relative"
            :class="hasNext ? 'before:absolute before:inset-y-0 before:left-2 before:w-[1px] before:bg-[#27272a]' : ''"
          />

          <span class="inline-block w-5 h-full relative">
            <span
              class="absolute left-2 top-0 w-[1px] bg-[#27272a]"
              :class="isLast(index) ? 'h-2' : 'h-full'"
            />
            <span class="absolute left-2 top-2 w-2 h-[1px] bg-[#27272a]" />
          </span>
        </div>

        <span :class="['truncate font-sans tracking-wide py-0.5', getTextColor(node)]">
          {{ node.title }}
        </span>

        <!-- Expander indicator -->
        <button
          v-if="node.children.length > 0"
          @click.stop="$emit('toggleCollapse', getHeadingKey(node))"
          class="p-0.5 rounded hover:bg-white/10 text-[#71717a] hover:text-[#fafafa] transition duration-200 z-10 shrink-0"
        >
          <ChevronRight v-if="isCollapsed(node)" class="w-3 h-3 transition-transform" />
          <ChevronDown v-else class="w-3 h-3 transition-transform" />
        </button>
      </div>

      <!-- Render children recursively if not collapsed -->
      <div v-if="node.children.length > 0 && !isCollapsed(node)" class="flex flex-col">
        <OutlineTree
          :nodes="node.children"
          :parentHasNextSibling="[...parentHasNextSibling, !isLast(index)]"
          :activeHeadingId="activeHeadingId"
          :collapsedHeadings="collapsedHeadings"
          :activeBlogId="activeBlogId"
          @select="$emit('select', $event)"
          @toggleCollapse="$emit('toggleCollapse', $event)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ChevronRight, ChevronDown } from 'lucide-vue-next';

interface OutlineNode {
  id: string;
  level: number;
  title: string;
  children: OutlineNode[];
}

const props = defineProps<{
  nodes: OutlineNode[];
  parentHasNextSibling: boolean[];
  activeHeadingId: string | null;
  collapsedHeadings: Record<string, boolean>;
  activeBlogId: string | null;
}>();

const emit = defineEmits<{
  select: [node: OutlineNode];
  toggleCollapse: [key: string];
}>();

function getHeadingKey(node: OutlineNode): string {
  return `${props.activeBlogId || 'global'}-${node.title}-${node.level}`;
}

function isCollapsed(node: OutlineNode): boolean {
  return props.collapsedHeadings[getHeadingKey(node)] || false;
}

function isLast(index: number): boolean {
  return index === props.nodes.length - 1;
}

function isActive(node: OutlineNode): boolean {
  return props.activeHeadingId === node.id;
}

function getTextColor(node: OutlineNode): string {
  if (node.level === 1) return 'text-[#fafafa]';
  if (node.level === 2) return 'text-[#a1a1aa]';
  return 'text-[#71717a]';
}

function handleSelect(node: OutlineNode) {
  emit('select', node);
}
</script>
