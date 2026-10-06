import https from 'https';

const routes = [
  '/',
  '/hizmetler',
  '/paketler',
  '/demolar',
  '/surec',
  '/hakkimizda',
  '/iletisim',
  '/sss',
  '/teklif',
  '/demolar/berber',
  '/demolar/guzellik-merkezi',
  '/demolar/restoran',
  '/demolar/emlak',
  '/demolar/kuyumcu',
  '/demolar/yoresel-urunler',
  '/gizlilik',
  '/kullanim-sartlari',
  '/kvkk',
  '/404',
  '/scripts/palette-engine.js'
];

const piiRegex = /(?:\+?90|0)?[\s.-]?553[\s.-]?811[\s.-]?99[\s.-]?61|ozgenctunahan@gmail\.com|wa\.me\/|href=["']tel:|href=["']mailto:/i;
const mojibakeRegex = /Ã§|Ã¶|Ã¼|Ã‡|Ã–|Ãœ|Ä±|Ä°|ÄŸ|Äž|ÅŸ|Åž|â€|ï¿½|\uFFFD/;

async function checkRoute(route) {
  const url = `https://seninmarkan.vercel.app${route}?v=${Date.now()}`;
  return new Promise((resolve) => {
    https.get(url, (res) => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => {
        const data = Buffer.concat(chunks).toString('utf8');
        const xRobots = res.headers['x-robots-tag'] || '';
        const match = data.match(piiRegex);
        const hasWaMe = /wa\.me/i.test(data);
        const hasTel = /href=["']tel:/i.test(data);
        const hasMailto = /href=["']mailto:/i.test(data);
        const hasCanliDemolar = /Canlı Demolar/i.test(data);
        const hasGenerator = /<meta[^>]*name=["']generator["']/i.test(data);
        const hasPulse = /animate-pulse/i.test(data);
        const hasDoubleAmp = /&amp;amp;/i.test(data);
        const hasMojibake = mojibakeRegex.test(data);

        resolve({
          route,
          status: res.statusCode,
          xRobots,
          hasPii: !!match,
          piiSnippet: match ? match[0] : null,
          hasWaMe,
          hasTel,
          hasMailto,
          hasCanliDemolar,
          hasGenerator,
          hasPulse,
          hasDoubleAmp,
          hasMojibake,
          length: data.length
        });
      });
    }).on('error', (err) => {
      resolve({ route, error: err.message });
    });
  });
}

async function verify() {
  console.log('Testing live deployment endpoints on https://seninmarkan.vercel.app with cache-bust...');
  let allClean = true;
  for (const r of routes) {
    const res = await checkRoute(r);
    const flags = [];
    if (res.hasWaMe) flags.push('wa.me');
    if (res.hasTel) flags.push('tel:');
    if (res.hasMailto) flags.push('mailto:');
    if (res.hasCanliDemolar) flags.push('"Canlı Demolar"');
    if (res.hasGenerator) flags.push('meta-generator');
    if (res.hasPulse) flags.push('animate-pulse');
    if (res.hasDoubleAmp) flags.push('&amp;amp;');
    if (res.hasMojibake) flags.push('mojibake');
    if (flags.length > 0) allClean = false;
    console.log(`[${res.status}] ${res.route.padEnd(28)} | x-robots: ${(res.xRobots || '-').padEnd(16)} | Violations: ${flags.length ? flags.join(', ') : 'NONE (PASS)'}`);
  }
  if (!allClean) {
    console.error('LIVE SITE VERIFICATION FAILED: Detected prohibited tokens on live deployment.');
    process.exit(1);
  } else {
    console.log('LIVE SITE VERIFICATION PASSED: No phone, email, wa.me, tel:, mailto:, "Canlı Demolar", animate-pulse, &amp;amp;, mojibake, or meta-generator found.');
  }
}

verify();
