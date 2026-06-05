import type { Blog, TagInfo, Folder, UserInfo } from '@/types';

export const mockBlogs: Blog[] = [
  { id: '1', title: '理解响应式原理', date: '2023-10-25', folderId: 'f1', content: '# 理解响应式原理\n\n状态管理的核心基础是响应式系统。\n\n当你想要复用代码块时，可以直接拖拽右侧的标签进来。', status: 'Published' },
  { id: '2', title: '全栈开发初探', date: '2023-11-02', folderId: 'f2', content: '# 全栈开发初探\n\nNode.js 是最容易上手的基础。', status: 'Draft' },
  { id: '3', title: '年度总结', date: '2023-12-31', folderId: 'f3', content: '# 我的年度总结\n\n充满收获的一年。', status: 'Published' },
];

export const mockTags: TagInfo[] = [
  { id: 't1', title: 'Proxy snippet', content: '```javascript\nnew Proxy(target, handler)\n```', type: 'code', width: 'col-span-1', folderId: 'tf_js' },
  { id: 't2', title: 'Design Quote', content: '> "Good design is obvious. Great design is transparent."\n> — Joe Sparano', type: 'markdown', width: 'col-span-2', folderId: 'tf3' },
  { id: 't3', title: 'Note Warn', content: '⚠️ **注意**：请务必检查环境变量是否配置完整。', type: 'markdown', width: 'col-span-1', folderId: 'tf_alerts' },
  { id: 't4', title: 'Fetch Helper', content: '```typescript\nasync function fetcher<T>(url: string): Promise<T> {\n  const res = await fetch(url);\n  if (!res.ok) throw new Error("API Network Error");\n  return res.json();\n}\n```', type: 'code', width: 'col-span-1', folderId: 'tf_js' },
  { id: 't5', title: 'Debounce Fn', content: '```typescript\nexport function debounce(fn: Function, delay = 300) {\n  let timer: any;\n  return (...args: any[]) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), delay);\n  };\n}\n```', type: 'code', width: 'col-span-1', folderId: 'tf_js' },
  { id: 't6', title: 'Tailwind Glassmorphism', content: '`bg-[#121214]/60 backdrop-blur-md border border-[#27272a] shadow-xl`', type: 'markdown', width: 'col-span-1', folderId: 'tf_css' },
  { id: 't7', title: 'Responsive grid', content: '```html\n<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">\n  <div>Card 1</div>\n  <div>Card 2</div>\n  <div>Card 3</div>\n</div>\n```', type: 'code', width: 'col-span-2', folderId: 'tf_css' },
  { id: 't8', title: 'Success Callout', content: ':::tip\n✅ **成功**: 数据已成功同步，可以在各个端实时查看详情。\n:::', type: 'markdown', width: 'col-span-1', folderId: 'tf_alerts' },
  { id: 't9', title: 'Steve Jobs Quote', content: '> "The only way to do great work is to love what you do."\n> — Steve Jobs', type: 'markdown', width: 'col-span-1', folderId: 'tf3' },
  { id: 't10', title: 'API Doc Template', content: '# API Documentation\n\n### Endpoint: `GET /api/v1/blogs`\n\n**Response Headers:**\n- `Content-Type: application/json`\n\n**Query Parameters:**\n- `limit` (optional): number of blogs to return\n- `offset` (optional): starting offset\n\n**Example Response:**\n\n```json\n{\n  "status": "success",\n  "data": []\n}\n```', type: 'markdown', width: 'col-span-3', folderId: 'tf_tech' },
  { id: 't11', title: 'Travel Outline', content: '## 🗺️ 游记 / 探索日程记录\n\n- **时间/地点**: [填写目的地]\n- **每日行程**:\n  1. 🌅 上午: [写下景点]\n  2. ☕ 中午: [品尝特色美食]\n  3. 🌌 下午/晚上: [自由漫步]\n- **心得随笔**:\n  > "步履不停，感受世界。"', type: 'markdown', width: 'col-span-2', folderId: 'tf_life' }
];

export const mockFolders: Folder[] = [
  { id: 'f_all', name: 'All' },
  { id: 'f1', name: 'Frontend' },
  { id: 'f2', name: 'Backend' },
  { id: 'f3', name: 'Thoughts' },
  { id: 'f4', name: 'Personal' },
  { id: 'f5', name: 'Diary' },
  { id: 'f6', name: 'Travel' },
  { id: 'f7', name: 'Finance' },
  { id: 'f8', name: 'Ideas' },
  { id: 'f9', name: 'Tech Stack' },
  { id: 'f10', name: 'Rust Ecosystem' },
  { id: 'f11', name: 'Go' },
  { id: 'f12', name: 'Python' },
  { id: 'f13', name: 'Machine Learning' },
  { id: 'f14', name: 'Architecture' },
  { id: 'f15', name: 'Design Patterns' },
  { id: 'f16', name: 'UI/UX' },
  { id: 'f17', name: 'DevOps' },
  { id: 'f18', name: 'Cloud Native' },
  { id: 'f19', name: 'Kubernetes' },
  { id: 'f20', name: 'Docker' },
  { id: 'f21', name: 'Databases' },
  { id: 'f22', name: 'PostgreSQL' },
  { id: 'f23', name: 'Redis' }
];

export const mockTagFolders: Folder[] = [
  { id: 'f_all', name: 'All' },
  { id: 'tf1', name: 'Code Snippets' },
  { id: 'tf_js', name: 'JS & TS', parentId: 'tf1' },
  { id: 'tf_css', name: 'CSS & Tailwind', parentId: 'tf1' },
  { id: 'tf2', name: 'Markdown Elements' },
  { id: 'tf_alerts', name: 'Alert Callouts', parentId: 'tf2' },
  { id: 'tf3', name: 'Inspiration Quotes' },
  { id: 'tf4', name: 'Blog Templates' },
  { id: 'tf_tech', name: 'Tech & Architecture', parentId: 'tf4' },
  { id: 'tf_life', name: 'Life & Travel', parentId: 'tf4' }
];

export const mockUsers: Array<UserInfo & { username: string; passwordHash: string }> = [
  {
    username: 'admin',
    passwordHash: 'admin',
    nickname: 'Admin JD',
    bio: 'Keep recording, keep thinking.',
    avatarUrl: ''
  }
];
