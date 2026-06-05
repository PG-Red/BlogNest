import { Extension, InputRule } from '@tiptap/core';

export const emojisMap: Record<string, string> = {
  ':smile:': '😄', ':rocket:': '🚀', ':heart:': '❤️', ':fire:': '🔥',
  ':check:': '✅', ':warn:': '⚠️', ':laugh:': '😆', ':cry:': '😢',
  ':angry:': '😠', ':clap:': '👏', ':thumbsup:': '👍', ':eyes:': '👀', ':star:': '⭐',
};

const emojiInputRules = Object.entries(emojisMap).map(([code, emoji]) => {
  return new InputRule({
    find: new RegExp(`${code}\\s*$`),
    handler: ({ state, range }) => {
      const { tr } = state;
      tr.replaceWith(range.from, range.to, state.schema.text(emoji + ' '));
    },
  });
});

export const EmojiExtension = Extension.create({
  name: 'emojis',
  addInputRules() { return emojiInputRules; },
});
