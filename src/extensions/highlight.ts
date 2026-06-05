import { InputRule } from '@tiptap/core';
import { Highlight } from '@tiptap/extension-highlight';

const highlightInputRule = new InputRule({
  find: /==([^=]+)==$/,
  handler: ({ state, range, match }) => {
    const { tr } = state;
    const content = match[1];
    if (content) {
      tr.replaceWith(range.from, range.to, state.schema.text(content).mark([state.schema.marks.highlight.create()]));
    }
  },
});

export const CustomHighlight = Highlight.extend({
  addInputRules() { return [highlightInputRule]; },
});
