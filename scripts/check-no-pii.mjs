import fs from 'fs';
import path from 'path';

// General patterns required by policy
const CORE_PATTERNS = [
  {
    name: 'Turkish Mobile Number',
    regex: /(?:\+?90|0)?[\s.-]?5\d{2}[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}/g,
  },
  {
    name: 'WhatsApp Direct Link',
    regex: /wa\.me\/\d/g,
  },
  {
    name: 'Tel Protocol Link',
    regex: /tel:/g,
  },
  {
    name: 'Mailto Protocol Link',
    regex: /mailto:/g,
  },
  {
    name: 'Email Address',
    regex: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,
  },
];

// Load optional local uncommitted .pii-patterns if present
const customPatterns = [];
const localPatternsFile = path.resolve(process.cwd(), '.pii-patterns');
if (fs.existsSync(localPatternsFile)) {
  try {
    const raw = fs.readFileSync(localPatternsFile, 'utf8');
    raw.split(/\r?\n/).forEach((line) => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        customPatterns.push({
          name: `Custom Pattern (${trimmed})`,
          regex: new RegExp(trimmed, 'gi'),
        });
      }
    });
  } catch (err) {
    console.warn('Warning: Could not read .pii-patterns file:', err.message);
  }
}

const ALL_PATTERNS = [...CORE_PATTERNS, ...customPatterns];

const TARGET_EXTENSIONS = new Set([
  '.html',
  '.js',
  '.mjs',
  '.cjs',
  '.json',
  '.xml',
  '.txt',
  '.webmanifest',
  '.astro',
  '.ts',
  '.tsx',
  '.md',
]);

const IGNORED_DIRS = new Set([
  '.git',
  'node_modules',
  '.astro',
  '.tempmediaStorage',
  'scratch',
]);

// Helper to mask numbers/emails in terminal output
function maskSensitive(text) {
  return text
    .replace(/(?:\+?90|0)?[\s.-]?5\d{2}[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}/g, '05**-***-**-**')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '****@****.***');
}

const isDistOnly = process.argv.includes('--dist');
const isSrcOnly = process.argv.includes('--src');

let scanRoots = [];
if (isDistOnly) {
  scanRoots = ['dist'];
} else if (isSrcOnly) {
  scanRoots = ['src', 'public'];
} else {
  // Default: scan dist if exists, otherwise src & public
  if (fs.existsSync(path.resolve(process.cwd(), 'dist'))) {
    scanRoots = ['dist'];
  } else {
    scanRoots = ['src', 'public'];
  }
}

let scannedFileCount = 0;
const violations = [];

function checkFile(filePath) {
  // Never check check-no-pii.mjs itself or third-party Three.js math bundle (float constants like PI match phone regex)
  if (filePath.endsWith('check-no-pii.mjs')) return;
  if (/(?:^|[\\/])three\.module\.[A-Za-z0-9_-]+\.js$/.test(filePath)) return;

  const ext = path.extname(filePath).toLowerCase();
  const basename = path.basename(filePath).toLowerCase();
  if (!TARGET_EXTENSIONS.has(ext) && !basename.endsWith('.webmanifest')) {
    return;
  }

  scannedFileCount++;
  let content;
  try {
    content = fs.readFileSync(filePath, 'utf8');
  } catch (e) {
    return;
  }

  const lines = content.split(/\r?\n/);
  lines.forEach((line, idx) => {
    for (const pattern of ALL_PATTERNS) {
      pattern.regex.lastIndex = 0;
      if (pattern.regex.test(line)) {
        violations.push({
          file: path.relative(process.cwd(), filePath).replace(/\\/g, '/'),
          line: idx + 1,
          rule: pattern.name,
          snippet: maskSensitive(line.trim()).substring(0, 100),
        });
        break;
      }
    }
  });
}

function walkDir(dir) {
  const absDir = path.resolve(process.cwd(), dir);
  if (!fs.existsSync(absDir)) return;

  const entries = fs.readdirSync(absDir, { withFileTypes: true });
  for (const entry of entries) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(absDir, entry.name);
    if (entry.isDirectory()) {
      walkDir(fullPath);
    } else {
      checkFile(fullPath);
    }
  }
}

scanRoots.forEach((root) => walkDir(root));

if (violations.length > 0) {
  console.error(`\n❌ [PII GUARD] Detected ${violations.length} forbidden data / contact pattern(s):\n`);
  violations.forEach((v) => {
    console.error(`  - ${v.file}:${v.line} [${v.rule}]`);
    console.error(`    Snippet: "${v.snippet}"\n`);
  });
  console.error('Build failed due to PII policy violation.\n');
  process.exit(1);
} else {
  console.log(`✅ [PII GUARD] Scanned ${scannedFileCount} file(s) across [${scanRoots.join(', ')}]. Zero PII / contact leaks found.`);
  process.exit(0);
}
