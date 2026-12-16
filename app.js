const paths = {
  layers: 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  book: 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5Q17 3 12 6v15',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M7 14h2m4 0h2m-8 3h2',
  moon: 'M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  bookmark: 'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-4.5Z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M4 6h.5M4 12h.5M4 18h.5M9 6h12M9 12h12M9 18h12',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  up: 'M12 20V4m-7 7 7-7 7 7',
  external: 'M5 19 19 5M6 5h13v13',
  wallet: 'M20 10V8q0-1-1-1H5a2 2 0 0 1 0-4h12v4M3 5v13q0 2 2 2h14q1 0 1-2v-2m1-6h-5a3 3 0 0 0 0 6h5zM16 13h.3',
  chart: 'M4 20v-5m5 5v-9m5 9v-6m5 6V9M3 10l6-6 5 4 6-6m-4 0h4v4',
  code: 'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  video: 'M3 7q0-2 2-2h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2ZM10 9l5 3-5 3Z',
  bag: 'M4 7h16l1 12q0 2-2 2H5q-2 0-2-2ZM8 10V7a4 4 0 1 1 8 0v3',
  building: 'M2 21h20M4 21V4q0-1 1-1h9q1 0 1 1v17m0-13h5v13M8 7h3m-3 4h3m-3 4h3m-2 6v-3',
  server: 'M3 4h18v6H3zM3 14h18v6H3zM7 7h.5M7 17h.5',
  chat: 'M21 11a9 9 0 0 1-13 8l-6 2 2-6a9 9 0 1 1 17-4ZM8 10h8m-8 4h4',
  cpu: 'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
  tasks: 'M3 6l2 2 4-5m-6 9 2 2 4-5M3 18l2 2 4-5M13 6h8m-8 6h8m-8 6h8',
  shield: 'M12 2q4 3 9 3v5q0 8-9 12-9-4-9-12V5q5 0 9-3ZM12 8v5m0 3v.1'
};
const icon = key => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[key] || paths.layers}"/></svg>`;
const escapeText = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const join = (list, render) => list.map(render).join('');
const main = document.querySelector('main');
const search = document.querySelector('#q');
const theme = document.querySelector('#theme');
const topButton = document.querySelector('#top');
const {categories, index, updated} = catalog;
const allGuides = [{id: 'guides-1', title: '总索引源', guides: index}, ...categories];
const articles = sections.flatMap(s => [s, ...s.items || []]);
const rules = ['summary-18', 'guides-14', 'summary-27', 'summary-26'];
const analysis = sections.filter(s => !rules.includes(s.id) && !['guides-0','summary-0'].includes(s.id));
const byId = id => articles.find(s => s.id === id);

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem('muse.' + key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem('muse.' + key, JSON.stringify(value)); }
  catch { /* 隐私模式下仅保留当前页面的选择 */ }
}
const favorites = new Set(read('saved', []));
let layout = read('layout', 'grid');
let onlySaved = false;
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  theme.innerHTML = icon(dark ? 'sun' : 'moon');
  theme.title = dark ? '切换到浅色' : '切换到深色';
}
setTheme(read('dark', matchMedia('(prefers-color-scheme: dark)').matches));
theme.onclick = () => {
  const dark = document.documentElement.dataset.theme !== 'dark';
  setTheme(dark);
  save('dark', dark);
};

function bookmark(c) {
  const saved = favorites.has(c.id);
  const label = (saved ? '取消收藏' : '收藏') + escapeText(c.title);
  return `<button data-save="${c.id}" aria-pressed="${saved}" title="${label}" aria-label="${label}">${icon('bookmark')}</button>`;
}
const badge = c => `<span class="badge ${escapeText(c.icon)}">${icon(c.icon)}</span>`;
function card(c) {
  return `<article class="card">
    ${badge(c)}
    <h3><a href="#${c.id}">${escapeText(c.title)}</a></h3>
    ${bookmark(c)}
    <p>${escapeText(c.description)}</p>
    <div class="bottom">
      <span>${icon('book')}${c.guides.length ? c.guides.length + ' 篇攻略' : '观察说明'}</span>
      <span>查看详情 ${icon('arrow')}</span>
    </div>
  </article>`;
}

function home() {
  const count = categories.reduce((sum, c) => sum + c.guides.length, 0);
  main.innerHTML = `
    <section class="hero">
      <h1>AI 变现全景图</h1>
      <p><span>系统梳理 AI 变现方式，</span>对比各方向的门槛、成本、可行性与风险。</p>
      <div class="metrics">
        <span>${icon('layers')}<b>${categories.length}</b> 个方向</span>
        <span>${icon('book')}<b>${count}</b> 篇攻略</span>
        <span>${icon('calendar')}${escapeText(updated)} 更新</span>
      </div>
    </section>
    <section id="directory"></section>`;
  directory();
}
function directory() {
  const list = categories.filter(c => !onlySaved || favorites.has(c.id));
  document.querySelector('#directory').innerHTML = `
    <div class="toolbar">
      <h2>${onlySaved ? '我的收藏' : '变现方向'} <small>${list.length}</small></h2>
      <button id="saved" aria-pressed="${onlySaved}">${icon('bookmark')}${onlySaved ? '全部方向' : '我的收藏'}</button>
      <div class="switch">
        ${join(['grid','list'], mode => `<button data-layout="${mode}" aria-pressed="${mode===layout}"
          aria-label="${mode==='grid'?'网格':'列表'}视图">${icon(mode)}</button>`)}
      </div>
    </div>
    <div class="cards ${layout}">${join(list, card)}</div>
    ${list.length ? '' : '<p class="empty">暂未收藏方向。点击卡片右上角的书签即可收藏。</p>'}`;
}

function source(url, title) {
  const href = /^https?:\/\//i.test(url) ? escapeText(url) : '#';
  return `<a class="source" href="${href}" target="_blank" rel="noopener noreferrer">${escapeText(title)} ${icon('external')}</a>`;
}
function guide(g) {
  return `<article class="guide">
    <span class="grade">${escapeText(g.grade)}</span>
    <h3>${source(g.url, g.title)}</h3>
    <p class="meta">${escapeText(g.author)} · ${escapeText(g.date)}</p>
    <p>${escapeText(g.note)}</p>
  </article>`;
}
function details(s) {
  return `
    ${join(s.paragraphs || [], p => `<p>${escapeText(p)}</p>`)}
    ${s.points ? `<ul>${join(s.points, p => `<li>${escapeText(p)}</li>`)}</ul>` : ''}
    ${s.fields ? `<dl>${join(Object.entries(s.fields), ([k,v]) =>
      `<dt>${escapeText(k)}</dt><dd>${escapeText(v)}</dd>`)}</dl>` : ''}
    ${s.sources ? `<div class="sources">${join(s.sources, (url,i) => source(url,'来源 '+(i+1)))}</div>` : ''}
    ${s.table ? `<div class="table"><table>${join(s.table, (row,i) => {
      const cell = i === 0 ? 'th' : 'td';
      return `<tr>${join(row, text => `<${cell}>${escapeText(text)}</${cell}>`)}</tr>`;
    })}</table></div>` : ''}
    ${s.id === 'summary-27' ? `<ol>${join(categories, c => `<li>${link(c)} · ${escapeText(c.scope)}</li>`)}</ol>` : ''}`;
}
const link = s => `<a href="#${s.id}">${escapeText(s.title)}</a>`;
function reading(title, menu, current, content) {
  main.innerHTML = `<div class="reading">
    <aside><h2>${title}</h2>
      ${join(menu, s => `<a href="#${s.id}" ${current === s.id ? 'aria-current="page"' : ''}>${escapeText(s.title)}</a>`)}
    </aside>
    <section class="sheet">${content}</section>
  </div>`;
  const active = main.querySelector('aside [aria-current]');
  if (active) active.scrollIntoView({block:'nearest', inline:'center'});
}
function showGuides(id) {
  const c = allGuides.find(g => g.id === id);
  const menu = [{id:'guides',title:'全部攻略'}, ...allGuides];
  const content = c ? `
    <div class="lead">${c.icon ? badge(c) : ''}<h1>${escapeText(c.title)}</h1>${c.icon ? bookmark(c) : ''}</div>
    ${c.scope ? `<p>${escapeText(c.scope)}</p>` : ''}
    ${c.related?.length ? `<h2>相关分析</h2><div class="related">${join(c.related, key => link(byId(key)))}</div>` : ''}
    ${c.notes?.length ? `<h2>观察说明</h2>${join(c.notes, n => `<p>${escapeText(n)}</p>`)}` : ''}
    ${c.guides.length ? `<h2>攻略与博主 · ${c.guides.length}</h2><a href="#guides-0">查看可信度分级说明 →</a>${join(c.guides, guide)}` : ''}
    ` : `
    <h1>攻略与博主</h1>
    ${details(byId('guides-0'))}
    ${join(allGuides, group => `<h2>${link(group)} →</h2>${join(group.guides,guide)}
      ${join(group.notes || [], text => `<p>${escapeText(text)}</p>`)}`)}`;
  reading('攻略与博主', menu, c?.id || 'guides', content);
}
function showAnalysis(id, maintenance) {
  const menu = maintenance ? rules.map(byId) : analysis;
  const s = menu.find(s => s.id === id || s.items?.some(item => item.id === id)) || menu[0];
  const next = menu[menu.indexOf(s) + 1];
  reading(maintenance ? '维护说明' : '方式分析', menu, s.id, `
    <h1>${escapeText(s.title)}</h1><p class="meta">更新于 ${escapeText(updated)}（Asia/Shanghai）</p>
    ${details(s)}
    ${s.id === 'summary-1' ? '<h2>来源与分析范围</h2>' + details(byId('summary-0')) : ''}
    ${s.items ? `<div class="related">${join(s.items, link)}</div>
      ${join(s.items, item => `<article id="${item.id}"><h2>${escapeText(item.title)}</h2>${details(item)}</article>`)}` : ''}
    <div class="next">${next ? '下一节 · ' + link(next) + ' →' : ''}</div>`);
}
function results(query) {
  const matches = values => values.join(' ').toLowerCase().includes(query.toLowerCase());
  const groups = allGuides.map(c => ({
    ...c, guides: c.guides.filter(g => matches(Object.values(g)))
  })).filter(c => c.guides.length || matches([c.title,c.description,c.scope,...c.notes || []]));
  const found = articles.filter(s => matches([s.title, ...s.paragraphs || [], ...s.points || [],
    ...Object.entries(s.fields || {}).flat(), ...s.table?.flat() || []]));
  main.innerHTML = `<section class="sheet results">
    <h1>搜索「${escapeText(query)}」</h1>
    <p class="meta" role="status">${groups.length} 个相关分类 · ${found.length} 个相关章节</p>
    ${!groups.length && !found.length ? '<p class="empty">没有找到相关内容，请尝试其他关键词。</p>' : ''}
    ${join(groups, c => `<h2>${link(c)} →</h2>${join(c.guides, guide)}`)}
    ${found.length ? `<h2>相关章节</h2><div class="related">${join(found, link)}</div>` : ''}
    <a href="#home">返回方向总览</a>
  </section>`;
}

function render() {
  const id = location.hash.slice(1);
  const query = search.value.trim();
  const guidePage = ['doc-guides','guides','guides-0'].includes(id) || allGuides.some(c => c.id === id);
  const maintenance = id === 'rules' || rules.includes(id);
  const page = guidePage ? 'guides' : maintenance ? 'rules' :
    id === 'doc-summary' || id === 'summary' || byId(id) ? 'summary' : 'home';
  document.querySelectorAll('nav a').forEach(a => {
    if (!query && a.hash === '#' + page) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  if (query) results(query);
  else if (page === 'home') home();
  else if (guidePage) showGuides(id);
  else showAnalysis(id, maintenance);
  document.title = main.querySelector('h1').textContent + ' · Muse';
  window.scrollTo(0,0);
  if (!query && id && byId(id)) document.getElementById(id)?.scrollIntoView();
}

document.addEventListener('click', e => {
  const button = e.target.closest('button');
  const a = e.target.closest('a[href^="#"]');
  if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
    search.value = '';
    if (a.hash === '#home') onlySaved = false;
    if (a.hash === location.hash) {
      e.preventDefault();
      render();
    }
  }
  if (!button) return;
  const id = button.dataset.save;
  if (id) {
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    save('saved', [...favorites]);
    if (onlySaved && main.querySelector('#directory')) directory();
    else {
      button.outerHTML = bookmark(categories.find(c => c.id === id));
      main.querySelector(`[data-save="${id}"]`).focus({preventScroll:true});
    }
  }
  if (button.id === 'saved' || button.dataset.layout) {
    if (button.id === 'saved') onlySaved = !onlySaved;
    else {
      layout = button.dataset.layout;
      save('layout', layout);
    }
    directory();
    document.querySelector(button.id ? '#saved' : `[data-layout="${layout}"]`).focus({preventScroll:true});
  }
});
const narrow = matchMedia('(max-width: 650px)');
function setPlaceholder() {
  search.placeholder = narrow.matches ? '搜索方向、攻略…' : '搜索方向、攻略、博主';
}
setPlaceholder();
narrow.addEventListener('change', setPlaceholder);
search.oninput = render;
document.addEventListener('keydown', e => {
  if (e.key === '/' && e.target !== search && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    search.focus();
  }
  if (e.key === 'Escape' && search.value) {
    search.value = '';
    render();
  }
});
topButton.innerHTML = icon('up');
topButton.onclick = () => window.scrollTo(0,0);
window.addEventListener('scroll', () => { topButton.hidden = scrollY < 450; });
window.addEventListener('hashchange', () => {
  search.value = '';
  render();
  main.focus({preventScroll:true});
});
render();
