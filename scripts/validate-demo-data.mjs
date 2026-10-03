import fs from 'fs';
import path from 'path';

console.log('Running demo data validator...');

// Scan demo files in src/pages/demolar/*.astro
const demoDir = path.resolve('src/pages/demolar');
const demoFiles = fs.readdirSync(demoDir).filter(f => f.endsWith('.astro') && f !== 'index.astro');

let errorCount = 0;

for (const file of demoFiles) {
  const filePath = path.join(demoDir, file);
  const content = fs.readFileSync(filePath, 'utf8');

  // Check for empty items in arrays: e.g. title: '' or name: '' or price: NaN
  // Also check for empty string items in list literals like ['item', '']
  const emptyStringInArray = /\[[^\]]*['"]\s*['"][^\]]*\]/g;
  let match;
  while ((match = emptyStringInArray.exec(content)) !== null) {
    console.error(`❌ [DATA VALIDATION] Empty string in array found in ${file}: "${match[0]}"`);
    errorCount++;
  }

  // Check for undefined or null titles in mock data objects
  const badObjectMatch = /\{\s*id:\s*['"][^'"]+['"],\s*title:\s*['"]\s*['"]/g;
  while ((match = badObjectMatch.exec(content)) !== null) {
    console.error(`❌ [DATA VALIDATION] Empty title in object found in ${file}: "${match[0]}"`);
    errorCount++;
  }
}

// Scan data files in src/data/demo/*.ts
const dataDir = path.resolve('src/data/demo');
if (fs.existsSync(dataDir)) {
  const dataFiles = fs.readdirSync(dataDir).filter(f => f.endsWith('.ts'));
  for (const file of dataFiles) {
    const filePath = path.join(dataDir, file);
    const content = fs.readFileSync(filePath, 'utf8');

    const emptyStringInArray = /\[[^\]]*['"]\s*['"][^\]]*\]/g;
    let match;
    while ((match = emptyStringInArray.exec(content)) !== null) {
      console.error(`❌ [DATA VALIDATION] Empty string in array found in data/${file}: "${match[0]}"`);
      errorCount++;
    }
  }
}

// Check Berber extra services in berber.astro specifically
const berberPath = path.join(demoDir, 'berber.astro');
if (fs.existsSync(berberPath)) {
  const berberContent = fs.readFileSync(berberPath, 'utf8');
  if (berberContent.includes("title: ''") || berberContent.includes("name: ''")) {
    console.error('❌ [DATA VALIDATION] Empty service name in berber.astro');
    errorCount++;
  }
}

if (errorCount > 0) {
  console.error(`\n❌ Demo data validation failed with ${errorCount} error(s).`);
  process.exit(1);
} else {
  console.log(`✅ Demo data validation passed for ${demoFiles.length} demo pages.`);
  process.exit(0);
}
