import { Node, mergeAttributes } from '@tiptap/core';
import { VueNodeViewRenderer } from '@tiptap/vue-3';
import CodeBlockComponent from '@/components/BlogEditor/CodeBlock.vue';

export const CustomCodeBlock = Node.create({
  name: 'codeBlock',
  group: 'block',
  content: 'text*',
  marks: '',
  code: true,
  defining: true,
  addAttributes() { return { language: { default: 'text' } }; },
  parseHTML() {
    return [{
      tag: 'pre',
      preserveWhitespace: 'full',
      getAttrs: (node: HTMLElement) => ({
        language: node.querySelector('code')?.className.replace('language-', '') || 'text',
      }),
    }];
  },
  renderHTML({ HTMLAttributes }: any) {
    return ['pre', mergeAttributes(HTMLAttributes), ['code', { class: HTMLAttributes.language ? `language-${HTMLAttributes.language}` : '' }, 0]];
  },
  addNodeView() { return VueNodeViewRenderer(CodeBlockComponent); },
});
