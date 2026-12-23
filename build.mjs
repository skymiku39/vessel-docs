// 把 vessel 專案的文件打包成單一個 index.html（不需要連網）。
// 用法：node build.mjs [vessel 專案路徑，預設 Y:/vessel]
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = process.argv[2] || 'Y:/vessel';
const DOCS = path.join(SRC, 'docs');
const REPO_URL = 'https://github.com/pomodorozhong/vessel';
const OUT = path.join(HERE, 'index.html');

const GROUPS = [
  { id: 'game-design', title: '玩法設計', tag: '草案', dir: 'game-design',
    order: ['README', 'happy-paths', 'region-run', 'player', 'campaign', 'backlog'] },
  { id: 'world-building', title: '世界觀設定', dir: 'world-building',
    order: ['README', 'power-system', 'gods', 'divine-war', 'game-mapping', 'gameplay-notes', 'glossary', 'open-questions'] },
  { id: 'tech', title: '技術', files: ['tech-direction.md'] },
];

// ---------- 讀檔 ----------
function walk(dir, base = '') {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...walk(path.join(dir, e.name), rel));
    else if (e.name.endsWith('.md')) out.push(rel);
  }
  return out;
}

const docs = []; // {key, rel, group, md}
for (const g of GROUPS) {
  let rels;
  if (g.dir) {
    const found = walk(path.join(DOCS, g.dir));
    const rank = (r) => {
      const i = g.order.indexOf(r.replace(/\.md$/, ''));
      return i < 0 ? 1000 : i;
    };
    found.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
    rels = found.map((r) => `${g.dir}/${r}`);
  } else {
    rels = g.files.filter((f) => fs.existsSync(path.join(DOCS, f)));
  }
  for (const rel of rels) {
    docs.push({ key: rel.replace(/\.md$/, ''), rel, group: g, md: fs.readFileSync(path.join(DOCS, rel), 'utf8').replace(/\r\n/g, '\n') });
  }
}
const byKey = new Map(docs.map((d) => [d.key, d]));

// ---------- 圖 ----------
const ARROWS = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ahead"/></marker></defs>`;
const box = (x, y, w, h, t1, t2, cls = '') =>
  `<g class="node ${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>` +
  (t2
    ? `<text x="${x + w / 2}" y="${y + h / 2 - 4}" class="t1">${t1}</text><text x="${x + w / 2}" y="${y + h / 2 + 15}" class="t2">${t2}</text>`
    : `<text x="${x + w / 2}" y="${y + h / 2 + 5}" class="t1">${t1}</text>`) + `</g>`;
const edge = (d, dashed) => `<path d="${d}" class="edge${dashed ? ' dashed' : ''}" marker-end="url(#ah)"/>`;
const lab = (x, y, t, anchor = 'middle') => `<text x="${x}" y="${y}" class="lab" text-anchor="${anchor}">${t}</text>`;

const DIAGRAMS = {
  'game-design/region-run#0': `<svg viewBox="0 0 880 465" role="img" aria-label="殘響的流動">${ARROWS}
${edge('M60,210 C60,414 160,414 260,414')}${box(260, 384, 160, 60, '信仰之力', '結算每點 1.2 分', 'gold')}${lab(165, 438, '信眾祈願')}
${edge('M180,160 C222,160 218,57 260,57')}${edge('M180,175 L260,175')}${edge('M180,190 C222,190 218,293 260,293')}
${edge('M420,57 C462,57 458,105 500,105')}${edge('M420,175 C462,175 458,128 500,128')}
${edge('M680,116 C745,116 790,140 790,190')}${edge('M420,293 C560,293 640,245 720,235')}
${edge('M260,308 C180,335 100,300 100,210', true)}
${box(20, 140, 160, 70, '地區殘響', '總量固定', 'pool')}${box(260, 30, 160, 54, '野生單位的源質')}${box(260, 148, 160, 54, '小兵的源質')}${box(260, 266, 160, 54, '奇觀裡的殘響')}
${box(500, 86, 180, 60, '擊殺方', '直接得到源質')}${box(720, 190, 140, 70, '神眷者的源質', '結算每點 1 分', 'gold')}
${lab(206, 98, '生成野生單位')}${lab(220, 167, '各方出兵')}${lab(206, 262, '奇觀吸收')}
${lab(462, 72, '被擊殺')}${lab(462, 168, '被擊殺')}
${lab(752, 108, '吸收', 'start')}${lab(585, 300, '神眷者到場轉化')}
${lab(112, 354, '奇觀被毀：未轉化的退回地區', 'start')}${lab(100, 128, '技能冷卻也會消耗')}
</svg>`,
  'game-design/campaign#0': `<svg viewBox="0 0 800 690" role="img" aria-label="戰役的流程" style="max-width:720px">${ARROWS}
<rect x="60" y="112" width="680" height="94" rx="14" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-dasharray="4 4"/>
${edge('M340,76 C300,100 250,105 225,128')}${edge('M460,76 C500,100 550,105 575,128')}
${edge('M150,206 L150,290')}${edge('M400,206 L400,290')}${edge('M650,206 L650,290')}
${edge('M150,350 L150,400')}${edge('M650,350 L650,400')}
${edge('M150,460 C150,532 220,532 290,532', true)}${edge('M600,454 C600,520 560,532 510,532')}${edge('M700,454 L700,500')}
${edge('M400,564 L400,620')}${edge('M510,548 C550,548 560,535 590,535', true)}
${box(300, 20, 200, 56, '自由選地區', '挑的時候全球時間停住')}
${box(90, 128, 270, 62, '爭奪戰', '有殘響與倒計時', 'pool')}${box(440, 128, 270, 62, '進攻對手的新地盤', '拿下後五分鐘內才能進')}
${box(40, 290, 220, 60, '得到地盤與強化')}${box(290, 290, 220, 60, '回到自由選地區', '帶走源質，拿不到地區')}${box(540, 290, 220, 60, '失去這一局的源質')}
${box(40, 400, 220, 60, '新地盤的五分鐘', '回去自由選地區，時間照走')}${box(540, 400, 220, 54, '還有地盤嗎')}
${box(290, 500, 220, 64, '反攻', '自動擲骰，或親自打防守戰', 'gold')}${box(590, 500, 170, 54, '退出戰役', '', 'muted')}
${box(290, 620, 220, 44, '回到自由選地區')}
${lab(158, 240, '摧毀祭壇、進攻打贏', 'start')}${lab(158, 258, '或歸零時收穫最高', 'start')}
${lab(408, 240, '歸零而對方較高', 'start')}${lab(408, 258, '或撤離', 'start')}${lab(658, 250, '落敗', 'start')}
${lab(160, 492, '有神明來反攻', 'start')}${lab(592, 482, '有：擊敗者立刻反攻一塊', 'end')}${lab(708, 482, '沒有', 'start')}
${lab(408, 598, '守住，或守不住而失去那塊地盤', 'start')}${lab(676, 580, '落敗後守不住、一塊都不剩')}
</svg>`,
  'world-building/power-system#0': `<svg viewBox="0 0 640 400" role="img" aria-label="力量體系總覽" style="max-width:560px">${ARROWS}
${edge('M320,76 L320,130')}${edge('M410,52 C500,52 545,88 545,130', true)}${edge('M320,186 L320,240')}${edge('M320,296 L320,330')}${edge('M100,296 C100,358 160,358 220,358')}
${box(230, 20, 180, 56, '聖歌', '世界原本的力量')}${box(215, 130, 210, 56, '殘響', '散落、混雜，要梳理才能用')}${box(470, 130, 150, 56, '渺脈', '此時不賦予功能', 'muted')}
${box(215, 240, 210, 56, '源質', '神可以直接使用的神力', 'gold')}${box(20, 240, 160, 56, '信仰之力', '來自人群與信仰')}${box(215, 330, 210, 56, '權能', '神表現出來的能力')}
${lab(330, 108, '被使用後轉換、殘留', 'start')}${lab(520, 78, '下級')}${lab(330, 218, '容器收攏並梳理', 'start')}
</svg>`,
};

// 以「%% happy-path」開頭的 mermaid 區塊由這裡自動畫：左欄是步驟（s1、s2…），右欄是例外（e4、e8b…，數字是它岔出去的步驟），ok 是成功。
function happyPath(lines) {
  if (!lines.some((l) => /%%\s*happy-path/.test(l))) return null;
  const steps = [], offs = [];
  let ok = null;
  for (const l of lines) {
    const m = l.match(/^\s*(\w+)\s*[\[(]+"?(.+?)"?[\])]+\s*$/);
    if (!m) continue;
    const [t1, t2 = ''] = m[2].split(/<br\s*\/?>/);
    if (/^s\d+$/.test(m[1])) steps.push({ t1, t2 });
    else if (/^e\d+/.test(m[1])) offs.push({ step: +m[1].match(/\d+/)[0], t1, t2 });
    else if (m[1] === 'ok') ok = { t1, t2 };
  }
  const W = 300, H = 56, PITCH = 88, LX = 20, RX = 400, TOP = 50;
  const sy = (n) => TOP + (n - 1) * PITCH;
  let out = '', last = -1000;
  steps.forEach((s, i) => {
    out += box(LX, sy(i + 1), W, H, s.t1, s.t2);
    if (i < steps.length - 1 || ok) out += edge(`M${LX + W / 2},${sy(i + 1) + H} L${LX + W / 2},${sy(i + 2)}`);
  });
  if (ok) out += box(LX, sy(steps.length + 1), W, H, ok.t1, ok.t2, 'gold');
  for (const o of offs.sort((a, b) => a.step - b.step)) {
    const y = Math.max(sy(o.step), last + H + 14);
    last = y;
    const a = sy(o.step) + H / 2, b = y + H / 2;
    out += edge(`M${LX + W},${a} C${LX + W + 40},${a} ${RX - 40},${b} ${RX},${b}`, true) + box(RX, y, W, H, o.t1, o.t2, 'muted');
  }
  const height = Math.max(sy(steps.length + (ok ? 1 : 0)) + H, last + H) + 20;
  return `<svg viewBox="0 0 ${RX + W + 20} ${height}" role="img" aria-label="happy path 流程圖">${ARROWS}${lab(LX + W / 2, 30, 'Happy path')}${lab(RX + W / 2, 30, '例外路徑（虛線：從這一步岔出去）')}${out}</svg>`;
}

// ---------- Markdown ----------
const esc =(s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function link(text, href, doc) {
  if (/^https?:/.test(href)) return `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
  const [p] = href.split('#');
  if (!p) return text;
  let k = path.posix.normalize(path.posix.join(path.posix.dirname(doc.rel), p)).replace(/\/$/, '').replace(/\.md$/, '');
  if (!byKey.has(k) && byKey.has(`${k}/README`)) k = `${k}/README`;
  if (byKey.has(k)) return `<a href="#/${k}">${text}</a>`;
  // 指到 docs 以外的檔案（原型、畫面草稿）：來源 repo 是公開的，連到 GitHub 上的同一個檔案
  const repoPath = path.posix.normalize(path.posix.join('docs', path.posix.dirname(doc.rel), p));
  if (!repoPath.startsWith('..') && !repoPath.startsWith('docs/') && fs.existsSync(path.join(SRC, repoPath))) return `<a href="${REPO_URL}/${fs.statSync(path.join(SRC, repoPath)).isDirectory() ? 'tree' : 'blob'}/main/${repoPath.replace(/\/$/, '')}" target="_blank" rel="noopener">${text}</a>`;
  return `<span class="dead" title="這份文件沒有收進這個頁面">${text}</span>`;
}

// 文件裡的圖片：頁面要能離線開啟，所以把 docs 底下的圖檔直接內嵌；找不到檔案就只留說明文字
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
function image(alt, src, doc) {
  if (/^https?:/.test(src)) return `<a href="${src}" target="_blank" rel="noopener">${alt || src}</a>`;
  const file = path.join(DOCS, path.posix.normalize(path.posix.join(path.posix.dirname(doc.rel), src))), mime = MIME[path.extname(file).toLowerCase()];
  if (!mime || !file.startsWith(DOCS) || !fs.existsSync(file)) return `<span class="dead" title="這張圖沒有收進這個頁面">${alt}</span>`;
  return `<img class="doc-img" alt="${alt}" loading="lazy" src="data:${mime};base64,${fs.readFileSync(file).toString('base64')}">`;
}

function inline(s, doc) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (m, c) => { codes.push(c); return `\u0001${codes.length - 1}\u0001`; });
  s = esc(s);
  s = s.replace(/&lt;(https?:\/\/[^\s&]+(?:&amp;[^\s&]+)*)&gt;/g, (m, h) => `<a href="${h}" target="_blank" rel="noopener">${h}</a>`);   // <網址> 形式的自動連結
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, t, h) => image(t, h, doc));
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, h) => link(t, h, doc));
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/&lt;br&gt;/g, '<br>');
  s = s.replace(/（(有草案|暫定，待討論|待抉擇)([^）]*)）/g, (m, tag, rest) => ` <span class="chip${tag === '有草案' ? '' : ' warn'}">${tag}</span>${rest ? `<span class="chip-note">${rest.replace(/^：/, '')}</span>` : ''} `);
  s = s.replace(/\u0001(\d+)\u0001/g, (m, i) => `<code>${esc(codes[+i])}</code>`);
  return s;
}

const RE_LIST = /^(\s*)([-*]|\d+\.)\s+(.*)$/;
const RE_HEAD = /^(#{1,6})\s+(.*)$/;
const isTableSep = (l) => /^\s*\|[\s:|-]+\|\s*$/.test(l || '');

function renderList(items, doc) {
  // items: [{indent, ordered, text}]
  let i = 0;
  const build = (indent) => {
    const ordered = items[i].ordered;
    let html = ordered ? '<ol>' : '<ul>';
    while (i < items.length && items[i].indent >= indent) {
      if (items[i].indent > indent) { html = html.replace(/<\/li>$/, '') + build(items[i].indent) + '</li>'; continue; }
      html += `<li>${inline(items[i].text, doc)}</li>`;
      i++;
    }
    return html + (ordered ? '</ol>' : '</ul>');
  };
  return build(items[0].indent);
}

function render(md, doc, state) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  let html = '';
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    // 程式碼區塊
    const fence = l.match(/^\s*```(\w*)/);
    if (fence) {
      const buf = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      if (fence[1] === 'mermaid') {
        const svg = DIAGRAMS[`${doc.key}#${state.diagram++}`] || happyPath(buf);
        html += svg ? `<figure class="diagram">${svg}</figure>` : `<pre><code>${esc(buf.join('\n'))}</code></pre>`;
      } else html += `<pre><code>${esc(buf.join('\n'))}</code></pre>`;
      continue;
    }
    const h = l.match(RE_HEAD);
    if (h) {
      const lv = h[1].length;
      if (lv === 1 && !state.title) { state.title = h[2]; i++; continue; }
      const id = `${doc.key.replace(/\W+/g, '-')}--${state.heads.length}`;
      state.heads.push({ lv, id, text: h[2].replace(/[`*]/g, '') });
      html += `<h${lv} id="${id}">${inline(h[2], doc)}</h${lv}>`;
      i++; continue;
    }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) { html += '<hr>'; i++; continue; }
    // 表格
    if (l.trim().startsWith('|') && isTableSep(lines[i + 1])) {
      const cells = (r) => r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
      const head = cells(l);
      i += 2;
      let rows = '';
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows += '<tr>' + cells(lines[i]).map((c) => `<td>${inline(c, doc)}</td>`).join('') + '</tr>';
        i++;
      }
      html += `<div class="table-wrap"><table><thead><tr>${head.map((c) => `<th>${inline(c, doc)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
      continue;
    }
    // 引言
    if (/^\s*>/.test(l)) {
      const buf = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, ''));
      html += `<blockquote>${render(buf.join('\n'), doc, state)}</blockquote>`;
      continue;
    }
    // 清單
    if (RE_LIST.test(l)) {
      const items = [];
      while (i < lines.length) {
        const m = lines[i].match(RE_LIST);
        if (m) { items.push({ indent: m[1].length, ordered: /\d/.test(m[2]), text: m[3] }); i++; continue; }
        if (lines[i].trim() && /^\s+/.test(lines[i]) && !/^\s*```/.test(lines[i])) { items[items.length - 1].text += ' ' + lines[i].trim(); i++; continue; }
        if (!lines[i].trim() && RE_LIST.test(lines[i + 1] || '') ) { i++; continue; }
        break;
      }
      html += renderList(items, doc);
      continue;
    }
    // 段落
    const buf = [];
    while (i < lines.length && lines[i].trim() && !RE_HEAD.test(lines[i]) && !RE_LIST.test(lines[i]) && !/^\s*```/.test(lines[i]) && !/^\s*>/.test(lines[i]) && !(lines[i].trim().startsWith('|') && isTableSep(lines[i + 1]))) buf.push(lines[i++].trim());
    html += `<p>${inline(buf.join(' '), doc)}</p>`;
  }
  return html;
}

for (const d of docs) {
  const state = { title: '', heads: [], diagram: 0 };
  d.html = render(d.md, d, state);
  d.title = state.title || d.key;
  d.heads = state.heads.filter((h) => h.lv === 2 || h.lv === 3);
  const plain = d.md.split('\n').find((l) => l.trim() && !/^(#|>|\||```|\s*[-*] )/.test(l)) || '';
  d.excerpt = plain.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`]/g, '').slice(0, 64);
}
// 導覽上的短名稱：README 用群組名
for (const d of docs) d.nav = /README$/.test(d.key) ? '總覽' : d.title;

// ---------- 版本資訊 ----------
let stamp = '';
try {
  const git = (c) => execSync(`git -C "${SRC}" ${c}`, { encoding: 'utf8' }).trim();
  stamp = `${git('branch --show-current')} @ ${git('rev-parse --short HEAD')}${git('status --porcelain -- docs') ? '（含未提交的修改）' : ''}`;
} catch { /* 不是 git repo 就不顯示 */ }
const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const built = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

// ---------- 組頁面 ----------
const navHtml = GROUPS.map((g) => {
  const items = docs.filter((d) => d.group === g);
  if (!items.length) return '';
  return `<div class="nav-group"><div class="nav-title">${g.title}${g.tag ? `<span class="chip">${g.tag}</span>` : ''}</div>` +
    items.map((d) => `<a class="nav-link" href="#/${d.key}" data-key="${d.key}">${esc(d.nav)}<span class="hit"></span></a>`).join('') + `</div>`;
}).join('');

const sections = docs.map((d, idx) => {
  const prev = docs[idx - 1], next = docs[idx + 1];
  const toc = d.heads.length
    ? `<nav class="toc"><div class="toc-title">這一頁</div>${d.heads.map((h) => `<a data-target="${h.id}" class="lv${h.lv}">${esc(h.text)}</a>`).join('')}</nav>`
    : '<nav class="toc"></nav>';
  return `<section class="doc" data-key="${d.key}" hidden>
<article><div class="crumb">${d.group.title}${d.group.tag ? ` <span class="chip">${d.group.tag}</span>` : ''}</div><h1>${esc(d.title)}</h1>${d.html}
<div class="pager">${prev ? `<a href="#/${prev.key}"><small>上一篇</small>${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a class="next" href="#/${next.key}"><small>下一篇</small>${esc(next.title)}</a>` : '<span></span>'}</div>
</article>${toc}</section>`;
}).join('\n');

const homeCards = GROUPS.map((g) => {
  const items = docs.filter((d) => d.group === g);
  if (!items.length) return '';
  return `<h2>${g.title}${g.tag ? ` <span class="chip">${g.tag}</span>` : ''}</h2><div class="cards">` +
    items.map((d) => `<a class="card" href="#/${d.key}"><b>${esc(d.title)}</b><span>${esc(d.excerpt)}</span></a>`).join('') + `</div>`;
}).join('');

// 首頁的文字直接取自玩法總覽（game-design/README.md），兩邊不會各說各話。
const gdDoc = byKey.get('game-design/README');
const gdSections = Object.fromEntries((gdDoc ? gdDoc.md : '').split(/^## /m).slice(1).map((s) => {
  const i = s.indexOf('\n');
  return [s.slice(0, i).trim(), s.slice(i + 1).trim()];
}));
const numbered = (name) => (gdSections[name] || '').split('\n')
  .map((l) => l.match(/^\d+\.\s+\*\*(.+?)\*\*\s*(.*)$/)).filter(Boolean)
  .map((m) => [m[1].replace(/[。.]$/, ''), inline((m[2].match(/^.*?。/) || [m[2]])[0], gdDoc)]);
const lead = gdDoc ? inline((gdSections['一句話'] || '').split('\n')[0], gdDoc) : '';
const pillars = numbered('設計支柱');
const nowDoing = numbered('目前在做什麼');
const steps = (list) => `<ol class="pillars">${list.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol>`;

const home = `<section class="doc home" data-key="" hidden><article>
<header class="hero">
  <div class="eyebrow">雅拉 · 神權之戰</div>
  <h1>vessel<span>容器</span></h1>
  <p class="lead">${lead}</p>
  <div class="hero-actions"><a class="btn primary" href="#/game-design/happy-paths">玩家會走的路</a><a class="btn" href="#/game-design/README">玩法總覽</a></div>
</header>
${nowDoing.length ? `<h2>目前在做什麼</h2>${steps(nowDoing)}` : ''}
<h2>殘響怎麼流動</h2>
<figure class="diagram">${DIAGRAMS['game-design/region-run#0']}</figure>
<h2>設計支柱</h2>
${steps(pillars)}
${homeCards}
</article><nav class="toc"></nav></section>`;

const css = `
:root{--bg:#f5f1e8;--panel:#ece6d8;--card:#fbf8f1;--ink:#26221b;--soft:#6b6455;--line:#d9d0bc;--gold:#96672a;--gold-soft:#efe2c6;--code:#e9e2d0;--warn:#a23b2a;--warn-soft:#f6ddd4;--shadow:0 1px 2px rgba(60,45,20,.08),0 8px 24px rgba(60,45,20,.06)}
:root[data-theme=dark]{--bg:#14151a;--panel:#191b21;--card:#1e2028;--ink:#e8e3d6;--soft:#9c978a;--line:#2e313b;--gold:#d6ad62;--gold-soft:#3a311d;--code:#262932;--warn:#f0907c;--warn-soft:#43231d;--shadow:0 1px 2px rgba(0,0,0,.4),0 8px 24px rgba(0,0,0,.25)}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.85 "Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;-webkit-text-size-adjust:100%}
h1,h2,h3,h4,.brand,.nav-title{font-family:"Noto Serif TC","Source Han Serif TC","Songti TC","PMingLiU",serif}
a{color:var(--gold);text-decoration:none}a:hover{text-decoration:underline}
.side{position:fixed;inset:0 auto 0 0;width:272px;background:var(--panel);border-right:1px solid var(--line);padding:22px 16px 16px;overflow-y:auto;display:flex;flex-direction:column;gap:14px;z-index:20}
.brand{display:flex;align-items:baseline;gap:10px;font-size:26px;font-weight:700;color:var(--ink);letter-spacing:.02em;padding:0 8px}
.brand small{font-size:12px;color:var(--soft);font-weight:400;font-family:inherit;letter-spacing:.2em}
.brand:hover{text-decoration:none}
.search{width:100%;padding:8px 12px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink);font:inherit;font-size:14px}
.search:focus{outline:2px solid var(--gold);outline-offset:1px}
.nav-group{display:flex;flex-direction:column;gap:1px}
.nav-title{font-size:13px;color:var(--soft);letter-spacing:.12em;padding:6px 8px 4px;display:flex;align-items:center;gap:8px}
.nav-link{display:flex;justify-content:space-between;align-items:center;padding:5px 10px;border-radius:7px;color:var(--ink);font-size:14.5px;line-height:1.5;border-left:3px solid transparent}
.nav-link:hover{background:var(--card);text-decoration:none}
.nav-link.active{background:var(--card);border-left-color:var(--gold);font-weight:600}
.nav-link.miss{display:none}.hit{font-size:11px;color:var(--soft)}
.side-foot{margin-top:auto;font-size:12px;color:var(--soft);line-height:1.6;padding:8px;border-top:1px solid var(--line)}
.theme{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:8px;padding:5px 10px;font:inherit;font-size:13px;cursor:pointer;margin-bottom:8px}
.chip{display:inline-block;font:500 11px/1.6 "Noto Sans TC","Microsoft JhengHei",sans-serif;letter-spacing:.05em;color:var(--gold);background:var(--gold-soft);border-radius:99px;padding:0 8px;vertical-align:middle;white-space:nowrap}
.chip.warn{color:var(--warn);background:var(--warn-soft)}.chip-note{font-size:13px;color:var(--soft);margin-left:4px}
main{margin-left:272px}
.doc{display:grid;grid-template-columns:minmax(0,780px) 220px;gap:48px;justify-content:center;padding:44px 40px 96px}
.doc[hidden]{display:none}
article{min-width:0}
.crumb{font-size:13px;color:var(--soft);letter-spacing:.1em;margin-bottom:4px}
article h1{font-size:34px;line-height:1.3;margin:0 0 24px;letter-spacing:.01em}
article h2{font-size:23px;line-height:1.4;margin:48px 0 14px;padding-bottom:8px;border-bottom:1px solid var(--line);scroll-margin-top:20px}
article h3{font-size:18px;margin:32px 0 8px;scroll-margin-top:20px}
article h4{font-size:16px;margin:24px 0 6px}
article p{margin:12px 0}article ul,article ol{padding-left:1.5em;margin:10px 0}article li{margin:4px 0}article li>ul,article li>ol{margin:2px 0}
article li::marker{color:var(--gold)}
strong{font-weight:700}
code{font:13.5px/1.5 "Cascadia Code",Consolas,"Noto Sans Mono CJK TC",monospace;background:var(--code);padding:1px 6px;border-radius:5px}
pre{background:var(--code);padding:14px 16px;border-radius:10px;overflow-x:auto}pre code{background:none;padding:0}
blockquote{margin:16px 0;padding:10px 16px;border-left:3px solid var(--gold);background:var(--gold-soft);border-radius:0 10px 10px 0}blockquote p{margin:4px 0}
hr{border:0;border-top:1px solid var(--line);margin:32px 0}
.table-wrap{overflow-x:auto;margin:16px 0;border:1px solid var(--line);border-radius:10px;background:var(--card)}
table{border-collapse:collapse;width:100%;font-size:14.5px;line-height:1.65}
th,td{padding:9px 14px;text-align:left;vertical-align:top;border-bottom:1px solid var(--line)}
th{font-weight:600;color:var(--soft);font-size:13px;letter-spacing:.06em;white-space:nowrap;background:var(--panel)}
tr:last-child td{border-bottom:0}td:first-child{white-space:nowrap;font-weight:600}
.dead{border-bottom:1px dotted var(--soft);cursor:help}
.doc-img{display:block;max-width:100%;height:auto;margin:12px 0;border:1px solid var(--line);border-radius:4px}
.diagram{margin:20px 0;padding:18px;background:var(--card);border:1px solid var(--line);border-radius:12px;overflow-x:auto;text-align:center}
.diagram svg{width:100%;min-width:560px;height:auto;display:inline-block}
.node rect{fill:var(--bg);stroke:var(--soft);stroke-width:1.3}.node.pool rect{stroke:var(--ink);stroke-width:2}
.node.gold rect{fill:var(--gold-soft);stroke:var(--gold);stroke-width:2}.node.muted rect{stroke-dasharray:4 4}
.node text{text-anchor:middle;fill:var(--ink)}.t1{font-size:15px;font-weight:600}.t2{font-size:12px;fill:var(--soft)!important;font-weight:400}
.edge{fill:none;stroke:var(--soft);stroke-width:1.5}.edge.dashed{stroke-dasharray:5 5}.ahead{fill:var(--soft)}
.lab{font-size:12.5px;fill:var(--gold);paint-order:stroke;stroke:var(--card);stroke-width:5px;stroke-linejoin:round}
.toc{position:sticky;top:44px;align-self:start;max-height:calc(100vh - 88px);overflow-y:auto;font-size:13px;line-height:1.5;display:flex;flex-direction:column;gap:2px;border-left:1px solid var(--line);padding-left:14px}
.toc:empty{border:0}.toc-title{color:var(--soft);letter-spacing:.12em;font-size:12px;margin-bottom:6px}
.toc a{color:var(--soft);cursor:pointer;padding:2px 0}.toc a:hover{color:var(--gold);text-decoration:none}.toc a.lv3{padding-left:12px;font-size:12.5px}.toc a.on{color:var(--gold);font-weight:600}
.pager{display:flex;justify-content:space-between;gap:16px;margin-top:64px;padding-top:20px;border-top:1px solid var(--line)}
.pager a{display:flex;flex-direction:column;padding:10px 16px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font-weight:600;max-width:48%}
.pager a:hover{border-color:var(--gold);text-decoration:none}.pager a.next{text-align:right;margin-left:auto}.pager small{color:var(--soft);font-weight:400;font-size:12px}
.hero{padding:36px 40px 34px;margin-bottom:8px;border:1px solid var(--line);border-radius:18px;background:radial-gradient(120% 140% at 100% 0%,var(--gold-soft),transparent 60%),var(--card);box-shadow:var(--shadow)}
.eyebrow{font-size:13px;letter-spacing:.3em;color:var(--gold)}
.hero h1{font-size:64px;line-height:1.1;margin:6px 0 14px;letter-spacing:.02em}.hero h1 span{font-size:20px;color:var(--soft);font-weight:400;margin-left:14px;letter-spacing:.3em}
.lead{font-size:18px;line-height:1.9;max-width:36em;margin:0 0 22px}
.hero-actions{display:flex;gap:10px;flex-wrap:wrap}
.btn{padding:8px 18px;border-radius:99px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:14.5px;font-weight:600}
.btn:hover{border-color:var(--gold);text-decoration:none}.btn.primary{background:var(--gold);border-color:var(--gold);color:var(--bg)}
.pillars{list-style:none;padding:0!important;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;counter-reset:p}
.pillars li{counter-increment:p;margin:0;padding:14px 16px;background:var(--card);border:1px solid var(--line);border-radius:12px;display:flex;flex-direction:column;gap:2px}
.pillars li::before{content:counter(p,cjk-ideographic);font:700 13px "Noto Serif TC",serif;color:var(--gold)}
.pillars span{font-size:13.5px;color:var(--soft);line-height:1.6}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
.card{display:flex;flex-direction:column;gap:4px;padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);transition:transform .12s,border-color .12s}
.card:hover{border-color:var(--gold);transform:translateY(-2px);text-decoration:none}
.card b{font-family:"Noto Serif TC","Source Han Serif TC","PMingLiU",serif;font-size:16.5px}.card span{font-size:13px;color:var(--soft);line-height:1.6}
.menu{display:none}
@media(max-width:1180px){.doc{grid-template-columns:minmax(0,780px)}.toc{display:none}}
@media(max-width:820px){
 .side{transform:translateX(-100%);transition:transform .2s;box-shadow:var(--shadow)}body.open .side{transform:none}
 main{margin-left:0}.doc{padding:64px 18px 72px}
 .menu{display:block;position:fixed;top:12px;left:12px;z-index:30;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:8px;padding:6px 12px;font:inherit;font-size:14px}
 .hero{padding:26px 22px}.hero h1{font-size:44px}article h1{font-size:28px}td:first-child{white-space:normal}
}
@media print{.side,.toc,.menu,.pager{display:none}main{margin:0}.doc{display:block!important;padding:0}.doc[hidden]{display:block!important}}
`;

const js = `
(function(){
var root=document.documentElement,docs=[].slice.call(document.querySelectorAll('.doc')),links=[].slice.call(document.querySelectorAll('.nav-link'));
function setTheme(t){root.dataset.theme=t;try{localStorage.setItem('vessel-theme',t)}catch(e){}document.getElementById('theme').textContent=t==='dark'?'切到淺色':'切到深色'}
var saved=null;try{saved=localStorage.getItem('vessel-theme')}catch(e){}
setTheme(saved||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
document.getElementById('theme').onclick=function(){setTheme(root.dataset.theme==='dark'?'light':'dark')};
var spy=null;
function route(){
  var key=decodeURIComponent(location.hash.replace(/^#\\/?/,''));
  var cur=docs.filter(function(d){return d.dataset.key===key})[0]||docs[0];
  docs.forEach(function(d){d.hidden=d!==cur});
  links.forEach(function(a){a.classList.toggle('active',a.dataset.key===cur.dataset.key)});
  document.title=(cur.dataset.key?cur.querySelector('h1').textContent+' · ':'')+'vessel';
  document.body.classList.remove('open');scrollTo({top:0,behavior:'instant'});
  if(spy)spy.disconnect();
  var toc=[].slice.call(cur.querySelectorAll('.toc a'));
  if(toc.length&&'IntersectionObserver' in window){
    spy=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)toc.forEach(function(a){a.classList.toggle('on',a.dataset.target===e.target.id)})})},{rootMargin:'0px 0px -75% 0px'});
    cur.querySelectorAll('h2[id],h3[id]').forEach(function(h){spy.observe(h)});
  }
}
addEventListener('hashchange',route);route();
document.addEventListener('click',function(e){var a=e.target.closest('.toc a');if(a){var h=document.getElementById(a.dataset.target);if(h)h.scrollIntoView()}});
document.getElementById('menu').onclick=function(){document.body.classList.toggle('open')};
var text={};docs.forEach(function(d){text[d.dataset.key]=d.textContent.toLowerCase()});
document.getElementById('q').addEventListener('input',function(){
  var q=this.value.trim().toLowerCase();
  links.forEach(function(a){
    var n=q?text[a.dataset.key].split(q).length-1:0;
    a.classList.toggle('miss',!!q&&!n);a.querySelector('.hit').textContent=q&&n?n:'';
  });
});
})();
`;

const page = `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>vessel</title>
<style>${css}</style>
</head>
<body>
<button class="menu" id="menu">目錄</button>
<aside class="side">
  <a class="brand" href="#/">vessel<small>容器</small></a>
  <input class="search" id="q" type="search" placeholder="搜尋文件內容" autocomplete="off">
  ${navHtml}
  <div class="side-foot"><button class="theme" id="theme"></button><div>產生時間 ${built}</div>${stamp ? `<div>${esc(stamp)}</div>` : ''}</div>
</aside>
<main>
${home}
${sections}
</main>
<script>${js}</script>
</body>
</html>
`;

fs.writeFileSync(OUT, page);
console.log(`已產生 ${OUT}（${docs.length} 份文件，${(page.length / 1024).toFixed(0)} KB）`);
