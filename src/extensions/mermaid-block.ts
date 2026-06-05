import { Node, mergeAttributes, InputRule } from '@tiptap/core';
import { VueNodeViewRenderer } from '@tiptap/vue-3';
import MermaidBlockComponent from '@/components/BlogEditor/MermaidBlock.vue';

export const MermaidBlock = Node.create({
  name: 'mermaidBlock',
  group: 'block',
  selectable: true,
  atom: true,
  addAttributes() {
    return { code: { default: 'graph TD\n  A[开始] --> B(步骤)\n  B --> C{条件}\n  C -- Yes --> D[完成]\n  C -- No --> B' } };
  },
  parseHTML() {
    return [{ tag: 'div[data-mermaid-block]', getAttrs: (node: HTMLElement) => ({ code: node.getAttribute('data-mermaid-block') }) }];
  },
  renderHTML({ HTMLAttributes }: any) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-mermaid-block': HTMLAttributes.code }), `\`\`\`mermaid\n${HTMLAttributes.code}\n\`\`\``];
  },
  addNodeView() { return VueNodeViewRenderer(MermaidBlockComponent); },
  addInputRules() {
    return [
      new InputRule({
        find: /^```mermaid\s*$/,
        handler: ({ state, range }: any) => {
          const { tr } = state;
          tr.replaceWith(range.from, range.to, state.schema.nodes.mermaidBlock.create());
        },
      }),
    ];
  },
});
