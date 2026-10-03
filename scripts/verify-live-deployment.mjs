import https from 'https';

const routes = [
  '/',
  '/demolar',
  '/demolar/berber',
  '/demolar/guzellik-merkezi',
  '/demolar/restoran',
  '/demolar/emlak',
  '/demolar/kuyumcu',
  '/demolar/yoresel-urunler',
  '/iletisim',
  '/scripts/palette-engine.js'
];

const piiRegex = /(?:\+?90|0)?[\s.-]?553[\s.-]?811[\s.-]?99[\s.-]?61|ozgenctunahan@gmail\.com|wa\.me\/905538119961/i;

async function checkRoute(route) {
  const url = `https://seninmarkan.vercel.app${route}?cb=${Date.now()}`;
  return new Promise((resolve) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const xRobots = res.headers['x-robots-tag'] || '';
        const match = data.match(piiRegex);
        resolve({
          route,
          status: res.statusCode,
          xRobots,
          hasPii: !!match,
          piiSnippet: match ? match[0] : null
        });
      });
    }).on('error', (err) => {
      resolve({ route, error: err.message });
    });
  });
}

async function verify() {
  console.log('Testing live deployment endpoints on https://seninmarkan.vercel.app...');
  for (const r of routes) {
    const res = await checkRoute(r);
    console.log(`[${res.status}] ${res.route} | x-robots: ${res.xRobots || '-'} | PII: ${res.hasPii ? 'FAIL: ' + res.piiSnippet : 'CLEAN'}`);
  }
}

verify();
