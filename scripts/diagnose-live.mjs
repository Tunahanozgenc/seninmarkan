// scripts/diagnose-live.mjs
async function checkLive() {
  const urls = [
    'https://seninmarkan.vercel.app/',
    'https://seninmarkan.vercel.app/favicon.ico',
    'https://seninmarkan.vercel.app/favicon.svg',
    'https://seninmarkan.vercel.app/apple-touch-icon.png',
    'https://seninmarkan.vercel.app/site.webmanifest'
  ];
  console.log('=== HTTP STATUS CHECKS ===');
  for (const u of urls) {
    try {
      const res = await fetch(u, { method: 'HEAD', headers: { 'Cache-Control': 'no-cache' } });
      console.log(`${res.status} | ${u} | Content-Type: ${res.headers.get('content-type')}`);
    } catch (e) {
      console.log(`ERR | ${u} | ${e.message}`);
    }
  }

  const res = await fetch('https://seninmarkan.vercel.app/?_t=' + Date.now(), { headers: { 'Cache-Control': 'no-cache' } });
  const html = await res.text();
  console.log('\n=== LIVE HTML DIAGNOSIS ===');
  console.log('HTML Byte Length:', html.length);
  
  const canonicalMatch = html.match(/<link[^>]*rel=["']canonical["'][^>]*>/i);
  console.log('Canonical Tag in Live HTML:', canonicalMatch ? canonicalMatch[0] : 'None');

  const ogUrlMatch = html.match(/<meta[^>]*property=["']og:url["'][^>]*>/i);
  console.log('og:url Tag in Live HTML:', ogUrlMatch ? ogUrlMatch[0] : 'None');

  const iconMatches = html.match(/<link[^>]*rel=["'](?:icon|apple-touch-icon|manifest)["'][^>]*>/gi);
  console.log('Icon & Manifest Tags in Live HTML:', iconMatches);

  const pulseMatches = html.match(/animate-pulse/gi);
  console.log('animate-pulse count in Live HTML:', pulseMatches ? pulseMatches.length : 0);

  const phrases = [
    'Canlı Talep Simülasyonu',
    'Otomatik Onay',
    'Yayında',
    'Doğrulanmış Konum',
    'Doğrulanmış Konum & İletişim',
    'Açık',
    'Hızlı Randevu',
    'Sen de dene',
    'seninmarkan.com'
  ];
  console.log('\n=== PHRASE AUDIT IN LIVE HTML ===');
  for (const p of phrases) {
    console.log(`Phrase "${p}": ${html.includes(p) ? 'FOUND ⚠️' : 'not found'}`);
  }

  console.log('\n=== VERCEL RESPONSE HEADERS ===');
  console.log('x-vercel-id:', res.headers.get('x-vercel-id'));
  console.log('x-matched-path:', res.headers.get('x-matched-path'));
  console.log('age:', res.headers.get('age'));
  console.log('cache-control:', res.headers.get('cache-control'));
  console.log('etag:', res.headers.get('etag'));
}

checkLive().catch(console.error);
