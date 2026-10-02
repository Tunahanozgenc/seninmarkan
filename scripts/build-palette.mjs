import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import esbuild from 'esbuild';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// 1. Read SEARCH_INDEX from src/config/nav.ts
const navPath = path.resolve(rootDir, 'src/config/nav.ts');
const navContent = fs.readFileSync(navPath, 'utf-8');
const searchIndexMatch = navContent.match(/export const SEARCH_INDEX: SearchEntry\[\] = (\[[\s\S]*?\]);/);

if (!searchIndexMatch) {
  console.error('[build-palette] ERROR: Could not find SEARCH_INDEX in src/config/nav.ts');
  process.exit(1);
}

const searchIndexRaw = (new Function(`return ${searchIndexMatch[1]}`))();
const CATS = ['Sayfalar', 'Hizmetler', 'Sektörler', 'Demolar', 'Hızlı Eylemler'];

// 2. Compact data: [title, desc, catIndex, href, icon, keywords]
const compactIndex = searchIndexRaw.map(item => {
  const t = item.title;
  const d = item.desc || '';
  const c = CATS.indexOf(item.category);
  const h = item.href;
  const i = item.icon || 'layout';
  const textWords = new Set((t + ' ' + d).toLowerCase().replace(/[^a-z0-9ğüşıöç]/g, ' ').split(/\s+/));
  const kw = (item.keywords || [])
    .filter(k => k && !textWords.has(k.toLowerCase()))
    .slice(0, 2)
    .join(' ');
  return [t, d, c, h, i, kw];
});

// 3. Robust, lightweight Palette Engine script
const engineCode = `
const C = ${JSON.stringify(CATS)};
const R = ${JSON.stringify(compactIndex)};

function norm(s) {
  return (s || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u')
    .replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/[^a-z0-9]/g, ' ').trim();
}

let b, m, inp, res, lastEl, sel = 0, cur = [], init = false;

export function initPaletteEngine() {
  if (init) return;
  init = true;
  b = document.getElementById('command-palette-backdrop');
  m = document.getElementById('command-palette-modal');
  inp = document.getElementById('palette-search-input');
  res = document.getElementById('palette-results-list');
  const closeBtn = document.getElementById('palette-close-btn');
  if (!b || !inp || !res) return;

  closeBtn?.addEventListener('click', closePalette);
  b.addEventListener('click', e => { if (e.target === b) closePalette(); });
  inp.addEventListener('input', () => handleSearch(inp.value));
  inp.addEventListener('keydown', handleKeyNavigation);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && b && !b.classList.contains('hidden')) {
      e.preventDefault();
      closePalette();
    }
  });
  window.__closeCommandPalette = closePalette;
}

export function openPalette() {
  initPaletteEngine();
  if (!b || !m || !inp) return;
  lastEl = document.activeElement;
  b.classList.remove('hidden');
  b.classList.add('flex');
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => {
    m.classList.remove('opacity-0', '-translate-y-4', 'scale-95');
    m.classList.add('opacity-100', 'translate-y-0', 'scale-100');
    inp.value = '';
    inp.focus();
    handleSearch('');
  });
}

export function closePalette() {
  if (!b || !m) return;
  m.classList.add('opacity-0', '-translate-y-4', 'scale-95');
  m.classList.remove('opacity-100', 'translate-y-0', 'scale-100');
  setTimeout(() => {
    b.classList.add('hidden');
    b.classList.remove('flex');
    document.body.style.overflow = '';
    lastEl?.focus?.();
  }, 150);
}

function handleSearch(q) {
  const s = norm(q);
  if (!s) {
    cur = R.slice(0, 8);
  } else {
    const scored = [];
    for (let i = 0; i < R.length; i++) {
      const it = R[i];
      const nt = norm(it[0]);
      const full = nt + ' ' + norm(it[1]) + ' ' + norm(it[5]);
      if (nt.startsWith(s)) scored.push([100, it]);
      else if (nt.includes(s)) scored.push([70, it]);
      else if (full.includes(s)) scored.push([40, it]);
    }
    cur = scored.sort((a, b) => b[0] - a[0]).map(x => x[1]);
  }
  sel = 0;
  renderResults();
}

function renderResults() {
  if (!res) return;
  if (!cur.length) {
    const tpl = document.getElementById('palette-empty-template');
    res.innerHTML = tpl ? tpl.innerHTML : '<div class="py-8 text-center text-slate-400 text-sm">Sonuç bulunamadı.</div>';
    return;
  }
  const groups = {};
  cur.forEach(it => { (groups[C[it[2]] || 'Diğer'] ??= []).push(it); });
  let html = '', idx = 0;
  for (const cat in groups) {
    html += '<div class="px-3 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">' + cat + '</div>';
    for (const it of groups[cat]) {
      const isSel = idx === sel;
      const ext = it[3].startsWith('http');
      html += '<a href="' + it[3] + '" ' + (ext ? 'target="_blank" rel="noopener" ' : '') + 'role="option" aria-selected="' + isSel + '" data-index="' + idx + '" class="palette-result-item"><div class="flex items-center gap-3 min-w-0"><span class="p-icon"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><use href="#p-ic-' + (it[4] || 'layout') + '"></use></svg></span><div class="min-w-0"><div class="p-title">' + it[0] + '</div><div class="p-desc">' + it[1] + '</div></div></div><span class="p-cat hidden sm:inline">' + (isSel ? '↵ Git' : cat) + '</span></a>';
      idx++;
    }
  }
  res.innerHTML = html;
  res.querySelectorAll('.palette-result-item').forEach(el => {
    el.addEventListener('mouseenter', () => { sel = +el.dataset.index; updateSel(); });
    el.addEventListener('click', closePalette);
  });
}

function updateSel() {
  res?.querySelectorAll('.palette-result-item').forEach((el, i) => {
    const isSel = i === sel;
    el.setAttribute('aria-selected', isSel);
    const span = el.querySelector('.p-cat');
    if (span && isSel) span.textContent = '↵ Git';
    if (isSel) el.scrollIntoView({ block: 'nearest' });
  });
}

function handleKeyNavigation(e) {
  if (!cur.length) return;
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    sel = (sel + 1) % cur.length;
    updateSel();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    sel = (sel - 1 + cur.length) % cur.length;
    updateSel();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    const item = cur[sel];
    if (item) {
      closePalette();
      if (item[3].startsWith('http')) window.open(item[3], '_blank', 'noopener,noreferrer');
      else window.location.href = item[3];
    }
  } else if (e.key === 'Escape') {
    e.preventDefault();
    closePalette();
  }
}
`;

const minified = esbuild.transformSync(engineCode, { minify: true, charset: 'utf8' }).code;
const targetPath = path.resolve(rootDir, 'public/scripts/palette-engine.js');
fs.mkdirSync(path.dirname(targetPath), { recursive: true });
fs.writeFileSync(targetPath, minified, 'utf-8');

const hash = crypto.createHash('md5').update(minified).digest('hex').slice(0, 8);
const metaPath = path.resolve(rootDir, 'src/config/palette-meta.json');
fs.writeFileSync(metaPath, JSON.stringify({ hash, generatedAt: new Date().toISOString() }, null, 2), 'utf-8');

const engineGzip = zlib.gzipSync(Buffer.from(minified, 'utf-8'));
const rawKb = (Buffer.byteLength(minified) / 1024).toFixed(2);
const gzipKb = (engineGzip.length / 1024).toFixed(2);

console.log(`[build-palette] Generated public/scripts/palette-engine.js (hash: ${hash}):`);
console.log(`  Raw:  ${rawKb} KB`);
console.log(`  Gzip: ${gzipKb} KB`);
