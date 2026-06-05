import { Node, mergeAttributes, InputRule } from '@tiptap/core';
import { VueNodeViewRenderer } from '@tiptap/vue-3';
import MathBlockComponent from '@/components/BlogEditor/MathBlock.vue';

export const MathBlock = Node.create({
  name: 'mathBlock',
  group: 'block',
  selectable: true,
  atom: true,
  addAttributes() { return { formula: { default: 'x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}' } }; },
  parseHTML() {
    return [{ tag: 'div[data-math-block]', getAttrs: (node: HTMLElement) => ({ formula: node.getAttribute('data-math-block') }) }];
  },
  renderHTML({ HTMLAttributes }: any) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-math-block': HTMLAttributes.formula }), `$$\n${HTMLAttributes.formula}\n$$`];
  },
  addNodeView() { return VueNodeViewRenderer(MathBlockComponent); },
  addInputRules() {
    return [
      new InputRule({
        find: /^\$\$\s*$/,
        handler: ({ state, range }: any) => {
          const { tr } = state;
          tr.replaceWith(range.from, range.to, state.schema.nodes.mathBlock.create());
        },
      }),
    ];
  },
});
