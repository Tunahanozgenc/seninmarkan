const http = require('http');
const { spawn } = require('child_process');
// global WebSocket is built-in in Node 24

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const VIEWPORTS = [
  { width: 320, height: 600, name: '320_mobile_xs' },
  { width: 360, height: 740, name: '360_android' },
  { width: 390, height: 844, name: '390_iphone14' },
  { width: 412, height: 915, name: '412_pixel' },
  { width: 430, height: 932, name: '430_iphone14promax' },
  { width: 768, height: 1024, name: '768_tablet' },
  { width: 820, height: 1180, name: '820_ipad' },
  { width: 1024, height: 768, name: '1024_desktop' },
  { width: 1280, height: 800, name: '1280_laptop' },
  { width: 1440, height: 900, name: '1440_macbook' },
  { width: 1920, height: 1080, name: '1920_fhd' },
  { width: 2560, height: 1440, name: '2560_qhd' }
];

async function runTest() {
  console.log('--- STARTING COMMERCIAL CLARITY CDP TEST ---');
  const edgeProc = spawn(EDGE_PATH, [
    '--headless=new',
    '--remote-debugging-port=9223',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 1500));

  function getTarget() {
    return new Promise((resolve, reject) => {
      http.get('http://127.0.0.1:9223/json', (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          const targets = JSON.parse(data);
          const page = targets.find(t => t.type === 'page');
          resolve(page);
        });
      }).on('error', reject);
    });
  }

  const pageTarget = await getTarget();
  console.log('Connected to Edge Page Target:', pageTarget.id);

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  let id = 1;
  const callbacks = new Map();
  const consoleErrors = [];

  ws.addEventListener('message', (event) => {
    const res = JSON.parse(event.data.toString());
    if (res.method === 'Runtime.consoleAPICalled') {
      if (res.params.type === 'error') {
        consoleErrors.push(res.params.args.map(a => a.value || a.description).join(' '));
      }
    }
    if (res.id && callbacks.has(res.id)) {
      callbacks.get(res.id)(res);
      callbacks.delete(res.id);
    }
  });

  function send(method, params = {}) {
    return new Promise(resolve => {
      const msgId = id++;
      callbacks.set(msgId, resolve);
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });
  }

  async function evalCode(expression) {
    const res = await send('Runtime.evaluate', { expression, returnByValue: true });
    return res.result?.result?.value !== undefined ? res.result.result.value : res.result?.value;
  }

  await new Promise(r => ws.addEventListener('open', r, { once: true }));
  await send('Page.enable');
  await send('Runtime.enable');
  await send('DOM.enable');

  // Test Home Page
  console.log('Navigating to http://localhost:4321/ ...');
  await send('Page.navigate', { url: 'http://localhost:4321/' });
  await new Promise(r => setTimeout(r, 2000));

  // Test Viewport Overflow on all screen sizes
  console.log('Testing horizontal overflow across viewports...');
  let totalOverflows = 0;
  for (const vp of VIEWPORTS) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: vp.width,
      height: vp.height,
      deviceScaleFactor: 1,
      mobile: vp.width < 1024
    });
    await new Promise(r => setTimeout(r, 200));

    const res = await evalCode(`
      (() => {
        const docEl = document.documentElement;
        const body = document.body;
        const hasDocOverflow = docEl.scrollWidth > docEl.clientWidth;
        const hasBodyOverflow = body.scrollWidth > body.clientWidth;
        const diff = Math.max(docEl.scrollWidth - docEl.clientWidth, body.scrollWidth - body.clientWidth);
        return { hasDocOverflow, hasBodyOverflow, diff };
      })()
    `);
    if (res.diff > 1) {
      console.error(`OVERFLOW DETECTED at ${vp.name} (${vp.width}x${vp.height}): diff=${res.diff}px`);
      totalOverflows++;
    } else {
      console.log(`✓ ${vp.name} (${vp.width}x${vp.height}): 0 overflow`);
    }
  }

  // Restore Desktop Viewport for interactive test
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });
  await new Promise(r => setTimeout(r, 300));

  // Test Deliverables rendering in PackagesExperience tabs
  console.log('Testing PackagesExperience package tab switching & deliverables...');
  const testPkgTabs = await evalCode(`
    (() => {
      const tabs = ['vitrin', 'katalog', 'isletme', 'ozel'];
      const results = [];
      for (const t of tabs) {
        const btn = document.querySelector('.package-tab-btn[data-package-tab="' + t + '"]');
        if (btn) btn.click();
        const card = document.getElementById('pkg-card-' + t);
        const isVisible = card && !card.classList.contains('hidden');
        const deliverablesCount = card ? card.querySelectorAll('ul li').length : 0;
        results.push({ tab: t, isVisible, deliverablesCount });
      }
      return results;
    })()
  `);
  console.log('Package tab test results:', testPkgTabs);

  // Test Decision Guide, Growth Ladder, and Responsive Comparison sections existence
  console.log('Testing presence of new commercial clarity sections on Home page...');
  const sectionsCheck = await evalCode(`
    (() => {
      const kararRehberi = document.getElementById('karar-rehberi');
      const projeHazirligi = document.getElementById('proje-hazirligi');
      const nasilCalisir = document.getElementById('nasil-calisir');
      const timelineSteps = nasilCalisir ? nasilCalisir.querySelectorAll('.rounded-2xl').length : 0;
      const ladderExists = document.body.textContent.includes('Bugün ihtiyacınız kadar başlayın');
      const responsiveCompExists = document.body.textContent.includes('Responsive Web vs Native Mobil Uygulama');
      const paymentArchExists = document.body.textContent.includes('Tek Sağlayıcı İlkesi');

      return {
        kararRehberi: !!kararRehberi,
        projeHazirligi: !!projeHazirligi,
        nasilCalisir: !!nasilCalisir,
        timelineSteps,
        ladderExists,
        responsiveCompExists,
        paymentArchExists
      };
    })()
  `);
  console.log('Commercial clarity sections:', sectionsCheck);

  // Test Quote Calculator Wizard Flow
  console.log('Testing Quote Calculator Wizard step navigation & summary...');
  const wizardTest = await evalCode(`
    (() => {
      // Step 1: Select second sector (Yöresel)
      const bizBtns = document.querySelectorAll('.scope-biz-btn');
      if (bizBtns[1]) bizBtns[1].click();

      // Answer existing website question (select 'yes')
      const webBtns = document.querySelectorAll('.has-website-btn');
      if (webBtns[1]) webBtns[1].click();

      // Answer primary goal question (select 'randevu')
      const goalBtns = document.querySelectorAll('.primary-goal-btn');
      if (goalBtns[3]) goalBtns[3].click();

      // Step 1 -> 2
      const nextBtn = document.getElementById('wizard-next-btn');
      nextBtn.click();
      const step2Visible = !document.getElementById('wizard-step-2').classList.contains('hidden');

      // Step 2: Select 'İşletme Araçları' package
      const pkgBtns = document.querySelectorAll('.scope-pkg-btn');
      if (pkgBtns[2]) pkgBtns[2].click();

      // Step 2 -> 3
      nextBtn.click();

      // Step 3 -> 4
      nextBtn.click();

      // Step 4: Select Shopier payment
      const paymentRadios = document.querySelectorAll('input[name="exclusive-payment"]');
      if (paymentRadios[1]) {
        paymentRadios[1].checked = true;
        paymentRadios[1].dispatchEvent(new Event('change'));
      }

      // Step 4 -> 5
      nextBtn.click();

      // Step 5: Select contact preference 'Telefon'
      const contactBtns = document.querySelectorAll('.contact-channel-btn');
      if (contactBtns[1]) contactBtns[1].click();

      // Step 5 -> 6 (Summary)
      nextBtn.click();
      const step6Visible = !document.getElementById('wizard-step-6').classList.contains('hidden');

      // Check summary content
      const summaryBiz = document.getElementById('summary-biz-type')?.textContent;
      const summaryWeb = document.getElementById('summary-website')?.textContent;
      const summaryGoal = document.getElementById('summary-goal')?.textContent;
      const summaryPkg = document.getElementById('summary-pkg-type')?.textContent;
      const summaryPayment = document.getElementById('summary-payment')?.textContent;
      const summaryContact = document.getElementById('summary-contact-pref')?.textContent;
      const whatsappHref = document.getElementById('wizard-whatsapp-cta')?.href;

      // Test copy button
      const copyBtn = document.getElementById('wizard-copy-summary-btn');
      const hasCopyBtn = !!copyBtn;

      return {
        step2Visible,
        step6Visible,
        summaryBiz,
        summaryWeb,
        summaryGoal,
        summaryPkg,
        summaryPayment,
        summaryContact,
        hasCopyBtn,
        whatsappHref
      };
    })()
  `);
  console.log('Wizard Flow Test Result:', wizardTest);

  // Test Demo page
  console.log('Navigating to http://localhost:4321/demolar/kuyumcu ...');
  await send('Page.navigate', { url: 'http://localhost:4321/demolar/kuyumcu' });
  await new Promise(r => setTimeout(r, 1500));

  const demoCheck = await evalCode(`
    (() => {
      const text = document.body.textContent;
      const hasAdaptedHeading = text.includes('Bu deneyimi kendi işletmenize uyarlayabiliriz');
      const hasFeatureBox = text.includes('BU ÖRNEKTE GÖRDÜĞÜNÜZ SİSTEMLER');
      const ctaBtn = document.querySelector('a[data-cta^="demo-adapt-"]');
      const ctaText = ctaBtn ? ctaBtn.textContent.trim() : '';
      const ctaHref = ctaBtn ? ctaBtn.href : '';
      return { hasAdaptedHeading, hasFeatureBox, ctaText, ctaHref };
    })()
  `);
  console.log('Demo Page Check Result:', demoCheck);

  console.log('Console Errors recorded during test:', consoleErrors);

  ws.close();
  edgeProc.kill();
  console.log('--- TEST FINISHED SUCCESSFULLY ---');
}

runTest().catch(console.error);
