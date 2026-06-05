import type { OutlineNode } from '@/types';

export function buildOutlineTree(flat: { id: string; level: number; title: string }[]): OutlineNode[] {
  const rootNodes: OutlineNode[] = [];
  const stack: OutlineNode[] = [];
  flat.forEach(item => {
    const node: OutlineNode = { ...item, children: [] };
    while (stack.length > 0 && stack[stack.length - 1].level >= node.level) stack.pop();
    if (stack.length === 0) rootNodes.push(node);
    else stack[stack.length - 1].children.push(node);
    stack.push(node);
  });
  return rootNodes;
}

export function parseOutline(markdown: string) {
  const lines = markdown.split('\n');
  return lines
    .filter(line => line.startsWith('#'))
    .map((line, i) => {
      const level = line.match(/^#+/)?.[0].length || 1;
      const title = line.replace(/^#+\s/, '');
      return { id: `heading-${i}`, level, title };
    });
}

export function matchTitle(hText: string, searchTitle: string) {
  const clean = (str: string) => str.replace(/[*_`#~\[\]()]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  return clean(hText) === clean(searchTitle);
}

export function stripMarkdown(md: string): string {
  let str = md;
  str = str.replace(/!\[(.*?)\]\(.*?\)/g, '$1');
  str = str.replace(/\[(.*?)\]\(.*?\)/g, '$1');
  str = str.replace(/^#+\s+/gm, '');
  str = str.replace(/(\*\*|__)(.*?)\1/g, '$2');
  str = str.replace(/(\*|_)(.*?)\1/g, '$2');
  str = str.replace(/^\s*>\s*/gm, '');
  str = str.replace(/^\s*[*+-]\s+/gm, '');
  str = str.replace(/^\s*\d+\.\s+/gm, '');
  str = str.replace(/`([^`]+)`/g, '$1');
  str = str.replace(/```[a-zA-Z]*\n([\s\S]*?)\n```/g, '$1');
  str = str.replace(/```[\s\S]*?```/g, '');
  return str.trim();
}
