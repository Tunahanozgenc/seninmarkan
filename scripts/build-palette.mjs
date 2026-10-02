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
const CATS = ['Sayfalar', 'Hizmetler', 'Sektörler', 'Demolar', 'Hızlı Eylemler']// 2. Compact data: [title, desc, catIndex, href, icon?, keywords?]
const compactIndex = searchIndexRaw.map(item => {
  const t = item.title;
  const d = (item.desc || '').slice(0, 10);
  const c = CATS.indexOf(item.category);
  const h = item.href;
  const i = (item.icon && item.icon !== 'layout') ? item.icon : '';
  const kw = (item.keywords || [])[0] || '';
  if (kw) return [t, d, c, h, i, kw];
  if (i) return [t, d, c, h, i];
  return [t, d, c, h];
});

// 3. Robust, lightweight Palette Engine script (≤3KB Gzip Target)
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

function esc(s) {
  return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function hl(t, q) {
  if (!q) return esc(t);
  const s = norm(q);
  if (!s) return esc(t);
  const i = norm(t).indexOf(s);
  if (i < 0) return esc(t);
  return esc(t.slice(0, i)) + '<mark class="p-mark">' + esc(t.slice(i, i + s.length)) + '</mark>' + esc(t.slice(i + s.length));
}

function getDom() {
  return {
    b: document.getElementById('command-palette-backdrop'),
    m: document.getElementById('command-palette-modal'),
    inp: document.getElementById('palette-search-input'),
    res: document.getElementById('palette-results-list'),
    cnt: document.getElementById('palette-live-count')
  };
}

let sel = 0, cur = [], lastEl = null, rawQuery = '';

export function openPalette(triggerEl) {
  const { b, m, inp } = getDom();
  if (!b || !m || !inp) return;
  lastEl = triggerEl || document.activeElement;
  window.__closeMobileNav?.();
  window.__smScrollLock?.lock('palette');

  b.classList.remove('hidden');
  b.classList.add('flex');
  b.setAttribute('aria-hidden', 'false');

  requestAnimationFrame(() => {
    m.classList.remove('opacity-0', '-translate-y-4', 'scale-95');
    m.classList.add('opacity-100', 'translate-y-0', 'scale-100');
    inp.value = '';
    inp.focus();
    if (!inp.dataset.pbound) {
      inp.dataset.pbound = '1';
      inp.addEventListener('input', (e) => handleSearch(e.target.value));
      inp.addEventListener('keydown', handleKeyNavigation);
    }
    handleSearch('');
  });
}

export function closePalette() {
  const { b, m, inp } = getDom();
  if (!b || !m) return;
  m.classList.add('opacity-0', '-translate-y-4', 'scale-95');
  m.classList.remove('opacity-100', 'translate-y-0', 'scale-100');
  setTimeout(() => {
    b.classList.add('hidden');
    b.classList.remove('flex');
    b.setAttribute('aria-hidden', 'true');
    window.__smScrollLock?.unlock('palette');
    if (inp) inp.value = '';
    if (lastEl?.focus && document.body.contains(lastEl)) lastEl.focus();
  }, 160);
}

export function togglePalette(triggerEl) {
  const { b } = getDom();
  if (b && !b.classList.contains('hidden')) {
    closePalette();
  } else {
    openPalette(triggerEl);
  }
}

export function handleSearch(q) {
  rawQuery = (q || '').trim();
  const s = norm(rawQuery);
  const { cnt } = getDom();

  if (!s) {
    cur = R.slice(0, 8);
  } else {
    const words = s.split(/\\s+/).filter(Boolean);
    const scored = [];
    for (let i = 0; i < R.length; i++) {
      const it = R[i];
      const nt = norm(it[0]);
      const nd = norm(it[1]);
      const nc = norm(C[it[2]] || '');
      const nk = norm(it[5] || '');
      const full = nt + ' ' + nd + ' ' + nc + ' ' + nk;

      if (!words.every(w => full.includes(w))) continue;

      let score = 20;
      if (nt.startsWith(s)) score = 100;
      else if (nt.includes(s)) score = 70;
      else if (words.every(w => nt.includes(w))) score = 60;
      else if (words.every(w => (nd + ' ' + nc).includes(w))) score = 40;

      scored.push([score, it]);
    }
    cur = scored.sort((a, b) => b[0] - a[0]).map(x => x[1]);
  }
  sel = 0;
  if (cnt) cnt.textContent = cur.length + ' sonuç bulundu.';
  renderResults();
}

function renderResults() {
  const { res, inp } = getDom();
  if (!res) return;
  if (!cur.length) {
    const tpl = document.getElementById('palette-empty-template');
    res.innerHTML = tpl ? tpl.innerHTML : '<div class="py-8 text-center text-slate-400 text-sm">Sonuç bulunamadı.</div>';
    if (inp) inp.removeAttribute('aria-activedescendant');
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
      html += '<a href="' + it[3] + '" id="palette-opt-' + idx + '" ' + (ext ? 'target="_blank" rel="noopener" ' : '') + 'role="option" aria-selected="' + isSel + '" data-index="' + idx + '" class="palette-result-item"><div class="p-box"><span class="p-icon"><svg viewBox="0 0 24 24"><use href="#p-ic-' + (it[4] || 'layout') + '"/></svg></span><div class="min-w-0"><div class="p-title">' + hl(it[0], rawQuery) + '</div><div class="p-desc">' + hl(it[1], rawQuery) + '</div></div></div><div class="p-end"><span class="p-cat hidden sm:inline">' + cat + '</span><kbd class="p-enter hidden ' + (isSel ? 'sm:inline-flex' : '') + '">Enter</kbd></div></a>';
      idx++;
    }
  }
  res.innerHTML = html;
  if (inp && cur[sel]) inp.setAttribute('aria-activedescendant', 'palette-opt-' + sel);

  res.querySelectorAll('.palette-result-item').forEach(el => {
    el.addEventListener('mouseenter', () => {
      sel = +el.dataset.index;
      updateSel();
    });
    el.addEventListener('click', (e) => {
      const href = el.getAttribute('href');
      if (!href) return;
      if (href.startsWith('http')) {
        closePalette();
      } else {
        e.preventDefault();
        closePalette();
        if (window.__smNavigate) window.__smNavigate(href);
        else window.location.assign(href);
      }
    });
  });
}

function updateSel() {
  const { res, inp } = getDom();
  if (!res) return;
  res.querySelectorAll('.palette-result-item').forEach((el, i) => {
    const isSel = i === sel;
    el.setAttribute('aria-selected', isSel);
    const enterKbd = el.querySelector('.p-enter');
    if (enterKbd) {
      if (isSel) enterKbd.classList.remove('hidden');
      else enterKbd.classList.add('hidden');
    }
    if (isSel) {
      el.scrollIntoView({ block: 'nearest' });
      if (inp) inp.setAttribute('aria-activedescendant', el.id);
    }
  });
}

export function handleKeyNavigation(e) {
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
      if (item[3].startsWith('http')) {
        window.open(item[3], '_blank', 'noopener,noreferrer');
      } else {
        if (window.__smNavigate) window.__smNavigate(item[3]);
        else window.location.assign(item[3]);
      }
    }
  } else if (e.key === 'Escape') {
    e.preventDefault();
    closePalette();
  }
}

// Single Global API
window.__smPalette = {
  open: openPalette,
  close: closePalette,
  toggle: togglePalette
};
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
