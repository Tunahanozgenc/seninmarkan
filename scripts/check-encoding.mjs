#!/usr/bin/env node
/**
 * scripts/check-encoding.mjs
 * Validates UTF-8 integrity across src/, public/, and dist/.
 * Fails if:
 *   - BOM (EF BB BF) detected
 *   - Mojibake sequences detected (Windows-1252 → UTF-8 double-encoding)
 *   - Replacement character U+FFFD detected
 * Usage:
 *   node scripts/check-encoding.mjs          # checks src/ public/
 *   node scripts/check-encoding.mjs --dist   # also checks dist/
 * Exit 0 = clean, Exit 1 = violations found.
 */
import { readFileSync, readdirSync, existsSync } from 'fs';
import path from 'path';

const BOM = Buffer.from([0xEF, 0xBB, 0xBF]);

// Common mojibake sequences from Windows-1252 → UTF-8 double-encoding
const MOJIBAKE = [
  'Ã§',  // ç
  'Ã¶',  // ö
  'Ã¼',  // ü
  'Ã‡',  // Ç
  'Ã–',  // Ö
  'Ãœ',  // Ü
  'Ä±',  // ı
  'Ä°',  // İ
  'ÄŸ',  // ğ
  'Äž',  // Ğ
  'ÅŸ',  // ş
  'Åž',  // Ş
  'â€',  // smart quotes
  'ï¿½', // U+FFFD replacement char (UTF-8 encoded)
  '\uFFFD', // raw replacement character
];

const SCAN_EXTS = ['.astro', '.ts', '.tsx', '.js', '.mjs', '.cjs', '.css', '.html', '.json', '.md', '.txt', '.svg'];
const SKIP_DIRS = ['node_modules', '.git', '.astro'];

const args = process.argv.slice(2);
const includeDist = args.includes('--dist');

function scanDir(dir, results = []) {
  if (!existsSync(dir)) return results;
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, f.name);
    if (f.isDirectory()) {
      if (!SKIP_DIRS.includes(f.name)) scanDir(full, results);
      continue;
    }
    if (!SCAN_EXTS.some(e => f.name.endsWith(e))) continue;

    const buf = readFileSync(full);
    const errors = [];

    // BOM check
    if (buf.length >= 3 && buf.subarray(0, 3).equals(BOM)) {
      errors.push('BOM detected (EF BB BF)');
    }

    // UTF-8 validity: attempt decode
    let text;
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(buf);
    } catch {
      errors.push('Invalid UTF-8 sequence');
      results.push({ file: full.replace(process.cwd() + path.sep, ''), errors });
      continue;
    }

    // Mojibake check
    for (const seq of MOJIBAKE) {
      if (text.includes(seq)) {
        errors.push(`Mojibake sequence: ${JSON.stringify(seq)}`);
      }
    }

    if (errors.length) {
      results.push({ file: full.replace(process.cwd() + path.sep, ''), errors });
    }
  }
  return results;
}

const dirs = ['src', 'public'];
if (includeDist) dirs.push('dist');

const violations = [];
for (const dir of dirs) scanDir(dir, violations);

const totalFiles = dirs.reduce((acc, d) => {
  function count(dd) {
    if (!existsSync(dd)) return 0;
    let n = 0;
    for (const f of readdirSync(dd, { withFileTypes: true })) {
      if (f.isDirectory() && !SKIP_DIRS.includes(f.name)) n += count(path.join(dd, f.name));
      else if (SCAN_EXTS.some(e => f.name.endsWith(e))) n++;
    }
    return n;
  }
  return acc + count(d);
}, 0);

if (violations.length === 0) {
  console.log(`✅ [ENCODING GUARD] Scanned ${totalFiles} file(s) in [${dirs.join(', ')}]. Zero encoding violations.`);
  process.exit(0);
} else {
  console.error(`❌ [ENCODING GUARD] Found ${violations.length} file(s) with encoding violations:\n`);
  for (const v of violations) {
    console.error(`  ${v.file}`);
    for (const e of v.errors) console.error(`    → ${e}`);
  }
  console.error(`\nScanned ${totalFiles} file(s) in [${dirs.join(', ')}].`);
  process.exit(1);
}
