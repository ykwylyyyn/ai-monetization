// 发布前运行 node check.mjs，无需安装依赖。
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

function load(file, name) {
  const code = readFileSync(new URL(file, import.meta.url), 'utf8').trim();
  const prefix = 'const ' + name + ' = ';
  assert(code.startsWith(prefix) && code.endsWith(';'), file + ' 声明格式错误');
  return JSON.parse(code.slice(prefix.length, -1));
}
const catalog = load('catalog.js', 'catalog');
const sections = load('analysis.js', 'sections');
const ids = new Set(['guides-0', 'guides-1', 'guides-14']);
const analysisIds = new Set();
const required = (obj, fields, where) => {
  for (const key of fields) {
    assert(typeof obj[key] === 'string' && obj[key].trim(), where + ' 缺少 ' + key);
  }
};
function link(url) {
  assert(/^https?:\/\//i.test(url) && new URL(url).hostname, '无效链接 ' + url);
}
function guides(list, where) {
  assert(Array.isArray(list), where + ' 缺少 guides 数组');
  const urls = new Set();
  for (const g of list) {
    required(g, ['title', 'author', 'date', 'url', 'grade', 'note'], where + ' ' + (g.title || '攻略'));
    link(g.url);
    assert(!urls.has(g.url), where + ' 重复链接 ' + g.url);
    urls.add(g.url);
    assert(/^[A-D](\/[A-D])*$/.test(g.grade), g.title + ' 评级应为 A–D 或斜线分隔的组合');
  }
}
assert(/^\d{4}-\d\d-\d\d$/.test(catalog.updated) &&
  new Date(catalog.updated).toISOString().startsWith(catalog.updated), '更新日期格式应为 YYYY-MM-DD');
for (const s of sections.flatMap(s => [s, ...(s.items || [])])) {
  required(s, ['id', 'title'], '分析章节');
  assert(/^(summary-[a-z0-9-]+|guides-0|guides-14)$/.test(s.id), '无效章节编号 ' + s.id);
  assert(!analysisIds.has(s.id), '重复章节编号 ' + s.id);
  analysisIds.add(s.id);
  for (const url of s.sources || []) link(url);
  if (s.fields) required(s.fields, Object.keys(s.fields), s.title);
  assert(s.items?.length || s.points?.length || s.paragraphs?.length || s.table?.length ||
    Object.keys(s.fields || {}).length, s.id + ' 缺少内容');
}
for (const id of ['summary-0','summary-1','summary-18','summary-26','summary-27','guides-0','guides-14']) {
  assert(sections.some(s => s.id === id), '缺少固定章节 ' + id);
}
guides(catalog.index, '总索引');
let count = 0;
for (const c of catalog.categories) {
  required(c, ['id', 'title', 'icon', 'description', 'scope'], '方向 ' + c.id);
  assert(/^guides-[a-z0-9-]+$/.test(c.id) && !ids.has(c.id), '重复或无效的方向编号 ' + c.id);
  ids.add(c.id);
  assert(Array.isArray(c.related) && Array.isArray(c.notes), c.title + ' 的 related 和 notes 应为数组');
  for (const key of c.related) assert(analysisIds.has(key), c.title + ' 引用了不存在的章节 ' + key);
  guides(c.guides, c.title);
  count += c.guides.length;
}
console.log(`检查通过：${catalog.categories.length} 个方向，${count} 篇分类攻略，${catalog.index.length} 条总索引，${analysisIds.size} 个章节与小节。`);
