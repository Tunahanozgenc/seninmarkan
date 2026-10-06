import fs from 'node:fs';

const html = fs.readFileSync('dist/index.html', 'utf8');

const regex = /<section[^>]*id="([^"]+)"/g;
let match;
const found = [];
while ((match = regex.exec(html)) !== null) {
  found.push(match[1]);
}
console.log('Sections in dist/index.html:', found);


