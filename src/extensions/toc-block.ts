import { Node, InputRule } from '@tiptap/core';
import { VueNodeViewRenderer } from '@tiptap/vue-3';
import TocBlockComponent from '@/components/BlogEditor/TocBlock.vue';

export const TocBlock = Node.create({
  name: 'tocBlock',
  group: 'block',
  selectable: true,
  atom: true,
  parseHTML() { return [{ tag: 'div[data-toc-block]' }]; },
  renderHTML() { return ['div', { 'data-toc-block': 'true' }, '[TOC]']; },
  addNodeView() { return VueNodeViewRenderer(TocBlockComponent); },
  addInputRules() {
    return [
      new InputRule({
        find: /^\[TOC\]\s*$/,
        handler: ({ state, range }: any) => {
          const { tr } = state;
          tr.replaceWith(range.from, range.to, state.schema.nodes.tocBlock.create());
        },
      }),
    ];
  },
});
