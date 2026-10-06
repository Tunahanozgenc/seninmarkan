import fs from 'fs';
import path from 'path';

/**
 * Prohibited claims and unverified marketing superlatives as mandated by the project Constitution.
 */
const PROHIBITED_RULES = [
  { id: 'pct-100', pattern: /%\s?100/i, desc: 'Absolute 100% claim' },
  { id: 'fda', pattern: /\bFDA\b/i, desc: 'FDA approval claim' },
  { id: 'sertifika', pattern: /sertifika/i, desc: 'Unverified certificate claim' },
  { id: 'garanti', pattern: /garanti/i, desc: 'Unverified guarantee claim' },
  { id: 'omur-boyu', pattern: /ömür\s*boyu/i, desc: 'Lifetime claim' },
  { id: 'patent', pattern: /patent/i, desc: 'Patent claim' },
  { id: 'acisiz', pattern: /acısız/i, desc: 'Painless medical/cosmetic claim' },
  { id: 'kalici', pattern: /kalıcı\s*sonuç/i, desc: 'Permanent result claim' },
  { id: 'steril', pattern: /\bsteril(ize)?\b/i, desc: 'Sterile environment claim' },
  { id: 'kurulus-yili', pattern: /kuruluş\s*yılı/i, desc: 'Unverified foundation year claim' },
  { id: 'tecrube-yili', pattern: /\b\d+\+?\s*yıl(lık)?\b/i, desc: 'Unverified years claim' },
  { id: 'puan-memnuniyet', pattern: /\b\d(\.\d)?\s*\/\s*5\b|danışman\s*memnuniyeti/i, desc: 'Unverified star/score rating claim' },
  { id: 'canli-iddiasi', pattern: /\bcanl[ıi]\s*(kroki|atölye|portföy|masa|veri|demo|sosyal)\b/i, desc: 'Fake real-time/live data claim' },
  { id: 'sure-vaadi', pattern: /saniyeler\s*içinde|dakikalar\s*içinde|dakika\s*içinde/i, desc: 'Immediate time promise' },
  { id: 'aninda', pattern: /(?<!(gönderim|teslimat)\s+)\banında\b/i, desc: 'Prohibited immediate "anında" claim' },
  { id: 'mutlak-sonuc', pattern: /\b(bitiren|sıfırlayan|sıfırlar)\b/i, desc: 'Absolute elimination claim ("bitiren", "sıfırlayan", "sıfırlar")' },
  { id: 'aktif-hizli', pattern: /aktif\s*(&|ve)\s*hızlı/iu, desc: 'Unverified status metric ("Aktif & Hızlı")' },
  { id: 'haritalar-uyumlu', pattern: /(Google\s*Haritalar\s*Uyumlu|Harita(lar)?\s*Uyumlu)/iu, desc: 'Unverified integration claim ("Google Haritalar Uyumlu")' },
  { id: 'destek-7-24', pattern: /7\s*\/\s*24\s*(kesintisiz|canlı|destek|yardım|hizmet|müşteri|iletişim)/iu, desc: 'Unverified 24/7 human support promise' },
  { id: 'otomatik-iddiasi', pattern: /\botomatik\s*(şablon|mesaj|atölye|hatırlatma)\b/i, desc: 'Fake automation claim' },
  { id: 'sifir-veri', pattern: /sıfır\s*veri\s*sızıntısı/i, desc: 'Absolute security claim ("sıfır veri sızıntısı")' },
  { id: 'marka-adlari', pattern: /\b(Hydrafacial|Iyzico|PayTR|Shopier|Stripe|Visa|Mastercard)\b/i, desc: 'Third-party brand name in demo interface' },
  { id: 'unvan-uzm-dr', pattern: /\b(Uzm\.|Dr\.)\b/i, desc: 'Unverified professional title (Uzm., Dr.)' },
  { id: 'cografi-gida', pattern: /(Eski\s+Kars\s+Kaşarı|Kemah\s+(Deri\s+)?Tulum|Trabzon\s+(Yayla\s+)?Tereyağı)/iu, desc: 'Protected geographic indication name' },
  { id: 'hardcoded-tarih', pattern: /\b\d{1,2}\s+(Eki|Kas|Ara|Oca|Şub|Mar|Nis|May|Haz|Tem|Ağu|Eyl)(?![a-zçğıöşüA-ZÇĞİÖŞÜ])/i, desc: 'Hard-coded calendar date in demo' },
  { id: 'cift-kacis', pattern: /&amp;amp;/i, desc: 'Double encoded ampersand' }
];

// Documented exceptions with reasons
const ALLOWLIST = [
  // capabilities.ts defines optional feature matrix for client quote wizard
  { filePattern: /capabilities\.ts/, ruleId: 'marka-adlari', reason: 'Feature capability matrix documentation' },
  { filePattern: /capabilities\.ts/, ruleId: 'garanti', reason: 'Documentation of optional SLA terms' },
  { filePattern: /solutions\.ts/, ruleId: 'marka-adlari', reason: 'Service solution packages referencing supported payment integrations' },
  { filePattern: /solutions\.ts/, ruleId: 'sertifika', reason: 'Technical SSL certificate for domain hosting' },
  { filePattern: /solutions\.ts/, ruleId: 'garanti', reason: 'Disclaimer explicitly stating no ranking guarantee is provided' },
  { filePattern: /src\/components\/QuoteCalculator\.astro/, ruleId: 'marka-adlari', reason: 'Quote wizard option label' },
  { filePattern: /(src\/pages\/hizmetler|dist\/hizmetler)/, ruleId: 'sertifika', reason: 'Technical SSL certificate included with hosting' },
  { filePattern: /(src\/pages\/surec|dist\/surec)/, ruleId: 'sertifika', reason: 'Technical SSL certificate setup' },
  // SSS & Informational text on main marketing pages discussing payment providers
  { filePattern: /(src\/pages\/sss|dist\/sss)/, ruleId: 'marka-adlari', reason: 'FAQ explaining third-party payment integration options' },
  { filePattern: /src\/components\/Faq\.astro/, ruleId: 'marka-adlari', reason: 'FAQ explaining third-party payment integration options' },
  { filePattern: /(src\/pages\/paketler|dist\/paketler)/, ruleId: 'garanti', reason: 'Service terms description' },
  { filePattern: /(src\/pages\/paketler|dist\/paketler)/, ruleId: 'sertifika', reason: 'Technical SSL certificate terms' },
  { filePattern: /(src\/pages\/paketler|dist\/paketler)/, ruleId: 'marka-adlari', reason: 'Supported payment integrations listed in solution package' },
  { filePattern: /src\/lib\/demo\/dates\.ts/, ruleId: 'hardcoded-tarih', reason: 'Date formatter regex pattern definition' },
  { filePattern: /scripts\/check-content-claims\.mjs/, ruleId: '*', reason: 'Content linter definition file' },
  { filePattern: /scratch\//, ruleId: '*', reason: 'Internal audit and scratch scripts' }
];

function isAllowlisted(filePath, ruleId) {
  const norm = filePath.replace(/\\/g, '/');
  return ALLOWLIST.some(item => {
    const fileMatch = item.filePattern.test(norm);
    const ruleMatch = item.ruleId === '*' || item.ruleId === ruleId;
    return fileMatch && ruleMatch;
  });
}

function checkContentClaims(targets) {
  console.log('🔍 Running Content Claims Linter...');
  let violations = 0;

  for (const target of targets) {
    if (!fs.existsSync(target)) continue;

    const files = fs.statSync(target).isFile()
      ? [target]
      : fs.readdirSync(target, { recursive: true })
          .map(f => path.join(target, f))
          .filter(f => fs.statSync(f).isFile() && /\.(astro|ts|js|html|md)$/.test(f));

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      const lines = content.split('\n');

      lines.forEach((line, lineIdx) => {
        // Exclude comments if necessary, but keep string literals
        for (const rule of PROHIBITED_RULES) {
          if (rule.pattern.test(line)) {
            if (isAllowlisted(file, rule.id)) continue;

            console.error(`❌ [CLAIM VIOLATION] [${rule.id}] ${file}:${lineIdx + 1}`);
            console.error(`   Rule: ${rule.desc}`);
            console.error(`   Line: ${line.trim()}`);
            violations++;
          }
        }
      });
    }
  }

  console.log(`Claims Scan Complete. Total Violations: ${violations}`);
  if (violations > 0) {
    process.exit(1);
  } else {
    console.log('✅ Content integrity verified. Zero prohibited claims found.');
  }
}

const args = process.argv.slice(2);
const defaultTargets = args.length > 0 ? args : ['src', ...(fs.existsSync('dist') ? ['dist'] : [])];
checkContentClaims(defaultTargets);
