import { Node, mergeAttributes, InputRule } from '@tiptap/core';
import { VueNodeViewRenderer } from '@tiptap/vue-3';
import MathInlineComponent from '@/components/BlogEditor/MathInline.vue';

export const MathInline = Node.create({
  name: 'mathInline',
  group: 'inline',
  inline: true,
  selectable: true,
  atom: true,
  addAttributes() { return { formula: { default: 'E=mc^2' } }; },
  parseHTML() {
    return [{ tag: 'span[data-math-inline]', getAttrs: (node: HTMLElement) => ({ formula: node.getAttribute('data-math-inline') }) }];
  },
  renderHTML({ HTMLAttributes }: any) {
    return ['span', mergeAttributes(HTMLAttributes, { 'data-math-inline': HTMLAttributes.formula }), `$${HTMLAttributes.formula}$`];
  },
  addNodeView() { return VueNodeViewRenderer(MathInlineComponent); },
  addInputRules() {
    return [
      new InputRule({
        find: /\$([^\$]+)\$$/,
        handler: ({ state, range, match }: any) => {
          const { tr } = state;
          const formula = match[1];
          if (formula) {
            tr.replaceWith(range.from, range.to, state.schema.nodes.mathInline.create({ formula }));
          }
        },
      }),
    ];
  },
});
