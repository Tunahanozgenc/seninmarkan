# Senin Markan — Mimari Rehberi & Standartları (Architecture Guide)

Bu doküman, **Senin Markan** web sitesinin ve sektörel interaktif demolarının yazılım mimarisini, veri akışını, bileşen tasarımını ve tavizsiz **Gizlilik-Öncelikli & Dürüstlük Anayasası** ilkelerini tanımlar.

---

## 1. Dizin Yapısı (Directory Structure)

```text
seninmarkan/
├── src/
│   ├── components/
│   │   ├── demo/                      # Paylaşılan Demo UI Bileşenleri
│   │   │   ├── Avatar.astro           # 2 harfli avatar, durum göstergesi ve erişilebilirlik
│   │   │   ├── StatusBadge.astro      # No-wrap semantik durum rozetleri (müsait, dolu, onaylandı)
│   │   │   ├── ShapeDrawer.astro      # Erişilebilir native <dialog> çekmece/modal bileşeni
│   │   │   ├── Sparkline.astro        # Küçük SVG mini trend çizgisi / bar (KPI kartları)
│   │   │   ├── Donut.astro            # SVG doluluk / tamamlanma ilerleme halkası
│   │   │   ├── Timeline.astro         # Randevu slotları ve usta zaman çizelgesi ızgarası
│   │   │   ├── KanbanLite.astro       # Hafif aşama iş akışı panosu (talep, teyit, gösterim)
│   │   │   ├── DetailSheet.astro      # Aşağı kaydırarak kapatılan erişilebilir alt detay çekmecesi
│   │   │   └── DemoBottomToolbar.astro# Mobil taşma korumalı (flex/grid) 56px alt araç çubuğu
│   │   ├── hero/                      # İnteraktif Hero Sahnesi ve Mini Demo
│   │   │   ├── HeroStage.astro        # Telefon + panel sahnesi ve sektör çipleri
│   │   │   ├── HeroPhone.astro        # CSS telefon çerçevesi ve mini randevu arayüzü
│   │   │   └── HeroPanel.astro        # Masaüstü tarayıcı çerçevesi ve senkron KPI paneli
│   │   ├── BrandLogo.astro            # Tekil SVG vitrin kemeri ve logo bileşeni
│   │   ├── MobileActionBar.astro      # 56px yapışkan marketing çubuğu & PWA standalone 4 sekmeli bar
│   │   ├── Icon.astro                 # Sıfır harici istekli inline SVG ikon seti
│   │   └── ...                        # Kurumsal site bileşenleri
│   ├── data/
│   │   └── demo/                      # Tip-güvenli demo veri katmanı
│   │       ├── types.ts               # DemoConfig, DemoThemeColor ve sektörel şemalar
│   │       ├── berber.ts              # Berber & kuaför sabit kurgusal verileri
│   │       ├── guzellik-merkezi.ts    # Güzellik merkezi seans ve paket verileri
│   │       ├── restoran.ts            # Salon masaları ve imza menü verileri
│   │       ├── kuyumcu.ts             # Mücevher vitrini ve örnek kur göstergeleri
│   │       ├── emlak.ts               # Gayrimenkul portföyü ve danışman verileri
│   │       ├── yoresel-urunler.ts     # Ürünler ve gramaj/koli seçenekleri
│   │       └── index.ts               # DEMO_CONFIGS haritası ve getDemoConfig()
│   ├── layouts/
│   │   ├── Layout.astro               # Ana kurumsal site yerleşimi
│   │   └── DemoShell.astro            # Demo kapsayıcı (çift görünüm: müşteri vs. yönetim paneli)
│   ├── lib/
│   │   ├── perf-guard.ts              # 60fps adaptif kare örnekleyici ve lite mod motoru
│   │   ├── hero/
│   │   │   └── engine.ts              # Hero interaktif mini demo durum makinesi
│   │   └── demo/                      # Saf TypeScript motorları (0 harici bağımlılık)
│   │       ├── a11y.ts                # Focus trap, ARIA announcer, klavye yönetimi
│   │       ├── dates.ts               # Dinamik tarih üretim ve biçimlendirme
│   │       ├── ics.ts                 # RFC 5545 uyumlu takvim dosyası üreticisi
│   │       ├── money.ts               # Türkiye Türkçesi para birimi biçimlendirici
│   │       ├── pmt.ts                 # Eşit taksitli kredi (annuity PMT) amortisman motoru
│   │       ├── pricing.ts             # Sepet, kuruş ve paket indirim hesaplayıcı
│   │       ├── store.ts               # Bellek-içi (Memory-Only) durum yöneticisi
│   │       └── url-params.ts          # Paylaşılabilir demo bağlantı parametre kodlayıcı
│   ├── pages/
│   │   ├── demolar/                   # Sektörel demo sayfaları
│   │   │   ├── berber.astro
│   │   │   ├── guzellik-merkezi.astro
│   │   │   ├── restoran.astro
│   │   │   ├── kuyumcu.astro
│   │   │   ├── emlak.astro
│   │   │   ├── yoresel-urunler.astro
│   │   │   └── index.astro
│   │   └── ...                        # Ana sayfalar (hizmetler, teklif, gizlilik vb.)
├── scripts/
│   ├── check-content-claims.mjs       # Anayasa ihlali ve dürüstlük denetleyicisi
│   ├── check-no-pii.mjs               # Kişisel veri ve iletişim bilgisi sızıntı koruması
│   └── validate-demo-data.mjs         # Demo veri doğruluğu ve boş alan denetleyicisi
└── tests/
    └── unit/                          # Saf motor ve sözleşme birim testleri (Vitest)
```

---

## 2. Veri Akışı Şeması (Data Flow Architecture)

Tüm demolar istemci tarafında **tamamen bellek-içi (in-memory)** çalışır. Kullanıcının tarayıcısına asla çerez, `localStorage`, `sessionStorage` veya `IndexedDB` kaydı yapılmaz. Harici sunuculara veya izleme servislerine ağ isteği gönderilmez.

```mermaid
flowchart TD
    A["Static Build (Astro SSG)"] -->|Tarih ve Tip Güvenli Veri| B["src/data/demo/*.ts"]
    B --> C["DemoShell & Demo Page (.astro)"]
    
    subgraph Client-Side Interaction ["İstemci Tarafı (Tarayıcı Belleği)"]
        C -->|İlk Durum (Initial State)| D["createDemoStore (store.ts)"]
        D -->|Durum Güncellemesi| E["Müşteri Seçim Akışı (Customer Flow)"]
        E -->|Anlık Senkron| F["Yönetim Paneli (Business Panel)"]
        E -->|Dinamik Tarih Formatlama| G["lib/demo/dates.ts"]
        E -->|Matematiksel Hesaplama| H["lib/demo/money.ts & pmt.ts"]
        E -->|Paylaşılabilir Bağlantı| I["lib/demo/url-params.ts (Query String)"]
        E -->|Randevu / Rezervasyon İndir| J["lib/demo/ics.ts (RFC 5545 .ics)"]
    end

    subgraph Security & Privacy Guarantees ["Tavizsiz Güvenlik Garantileri"]
        K["localStorage: 0 byte"]
        L["sessionStorage: 0 byte"]
        M["Cookies: 0 byte"]
        N["External HTTP Requests: 0"]
        O["Card / CVV Inputs: 0"]
    end

    D -.-> Security & Privacy Guarantees
```

---

## 3. Tavizsiz Anayasa ve Zero-PII Standartları

Herhangi bir kod tabanına katkıda bulunurken veya yeni demo geliştirirken aşağıdaki kurallar **istisnasız** geçerlidir:

1. **Bellek-İçi Durum (Memory-Only State):**
   - Demolarda `localStorage`, `sessionStorage`, `document.cookie` ve `indexedDB` kullanımı kesinlikle YASAKTIR.
   - Durum paylaşımı yalnızca URL query string (`lib/demo/url-params.ts`) üzerinden güvenli biçimde yapılır.
2. **Sıfır Harici Ağ İsteği (Zero External Network Requests):**
   - Demo sayfalarında üçüncü taraf CDN (Google Fonts, unpkg, cdnjs vb.) YASAKTIR.
   - Tüm fontlar kendi sunucumuzda barındırılır (`@fontsource-variable/inter`), tüm ikonlar inline SVG olarak sunulur.
3. **Sıfır Ödeme / Kart Girişi:**
   - Demolarda asla gerçek veya temsili kredi kartı numarası, son kullanma tarihi, CVV veya BIN input alanı yer almaz.
   - Ödeme seçenekleri radyo düğmeleri olarak kurgulanır (Örn: "Salon / Kapıda Ödeme", "Banka Havalesi / FAST", "Randevu Kaporası").
4. **Dürüstlük ve İddia Yasağı:**
   - Sayfalarda doğrulanamayan hiçbir iddia bulunamaz: "%100 ...", "FDA / TSE / ISO onaylı", "ödüllü", "patentli", "ömür boyu", "steril", "acısız", "kesin sonuç", "doğal/katkısız/şifalı".
   - Kurgusal işletmelerde gerçek şahıs, ünlü veya gerçek cadde/sokak isimleri kullanılamaz; daima örnek niteliğinde kurgusal isimler kullanılır.
   - Yapay aciliyet ("sadece 2 koltuk kaldı", "hemen tükeniyor") uygulanamaz.

---

## 4. Yeni Demo Ekleme Rehberi (Step-by-Step)

Yeni bir sektörel demo eklemek için aşağıdaki adımları sırayla takip edin:

### Adım 1: Veri Şemasını ve Config Dosyasını Oluşturun
1. `src/data/demo/types.ts` dosyasına yeni sektörün tip arayüzünü ekleyin (Örn: `OtoServisConfig extends BaseDemoConfig`).
2. `src/data/demo/<sektor-id>.ts` dosyasını oluşturun ve `satisfies DemoConfig` kuralına uygun olarak dışa aktarın:
   ```ts
   import type { OtoServisConfig } from './types';

   export const otoServisConfig: OtoServisConfig = {
     id: 'oto-servis',
     businessName: 'Usta Eller Oto Servis',
     demoTitle: 'Usta Eller Oto Servis | Periyodik Bakım ve Randevu Demosu',
     // ...
   };
   ```
3. `src/data/demo/index.ts` dosyasına yeni config'i ekleyin ve `DEMO_CONFIGS` haritasına kaydedin.

### Adım 2: Demo Sayfasını Oluşturun
1. `src/pages/demolar/<sektor-id>.astro` dosyasını oluşturun.
2. `DemoShell.astro` bileşenini içe aktarın:
   ```astro
   ---
   import DemoShell from '../../layouts/DemoShell.astro';
   import { otoServisConfig } from '../../data/demo/oto-servis';
   import Avatar from '../../components/demo/Avatar.astro';
   import StatusBadge from '../../components/demo/StatusBadge.astro';
   ---

   <DemoShell
     demoId={otoServisConfig.id}
     demoTitle={otoServisConfig.demoTitle}
     demoDesc={otoServisConfig.demoDesc}
     sectorName={otoServisConfig.sectorName}
     themeColor={otoServisConfig.themeColor}
     features={otoServisConfig.features}
     defaultChannels={otoServisConfig.defaultChannels}
     defaultPayment={otoServisConfig.defaultPayment}
   >
     <div slot="customer">...</div>
     <div slot="admin">...</div>
   </DemoShell>
   ```

### Adım 3: Etkileşim ve İstemci Mantığını Bağlayın
1. Durum yönetimi için `createDemoStore` kullanın.
2. Randevu takvimi için `src/lib/demo/dates.ts` içindeki `nextDays()` fonksiyonundan yararlanın (böylece tarihler asla geçmişte kalmaz).
3. Para birimi gösterimlerinde daima `formatTRY()` kullanın.
4. `.ics` takvim dışa aktarımı için `generateIcsCalendar()` fonksiyonunu bağlayın.
5. DOM manipülasyonunda `innerHTML` yerine güvenli DOM API'lerini (`textContent`, `createElement`, `cloneNode`) kullanın.

### Adım 4: Otomatik Doğrulama ve Testleri Çalıştırın
Tüm aşamaları doğrulamak için terminalden aşağıdaki komutları çalıştırın:
```bash
npm run test:unit       # Saf motor ve config testleri
npm run check:data      # Veri bütünlüğü denetimi
npm run check:claims    # Anayasa dürüstlük denetleyicisi
npm run check:pii       # Sıfır kişisel veri sızıntı denetleyicisi
npx astro check         # Tip denetimi
npm run build           # Statik üretim doğrulaması
```
Tüm kontroller yeşil olduğunda demo yayına hazırdır.

---

## 5. Teklif Sihirbazı Mimarisi (Quote Wizard Architecture)

Teklif sihirbazı (`/teklif`), karmaşık monolitik yapı yerine sorumlulukları ayrıştırılmış modüler bir mimariye sahiptir (her dosya <= 400 satır):

```text
src/
├── data/wizard/
│   └── steps.ts            # Sektör, aksiyon, kanal, ödeme, cms, mobil ve ekstralar (WIZARD_ALLOWED)
├── lib/wizard/
│   ├── recommend.ts        # Saf kural tabanlı paket öneri motoru (pure function)
│   ├── state.ts            # Bellek-içi durum ve URL sorgu senkronizasyonu
│   └── client.ts           # İstemci animasyon, geçiş (250ms slide) ve DOM etkileşim yöneticisi
└── components/wizard/
    ├── WizardRail.astro    # 3 aşamalı stepper rayı ve yapışkan ilerleme çubuğu
    ├── OptionCard.astro    # Dokunmatik dostu (min 44px) tekli/çoklu seçim kartları
    ├── OptionGrid.astro    # Adım başlık ve kart ızgarası konteyneri
    ├── SummaryPanel.astro  # Masaüstü yapışkan canlı özet paneli
    ├── MobileSummarySheet.astro # Mobil yüzen buton ve alt çekmece modalı
    ├── ContactStep.astro   # İletişim formu, Honeypot ve Web3Forms API
    └── ThankYou.astro      # Şeffaf 3 aşamalı takip ve RFC 5545 .ics takvim dışa aktarımı
```

---

## 6. PWA ve Çevrimdışı (Offline) Mimarisi

Senin Markan, hem Android hem iOS cihazlarda yerel uygulama (standalone) deneyimi sunacak şekilde yapılandırılmıştır:

1. **Vanilla Service Worker (`public/sw.js`):**
   - Boyut bütçesi: <= 3KB gzip (gerçek boyut: ~1.27 KB gzip).
   - `Navigation requests` (`req.mode === 'navigate'`): Network-First; bağlantı koptuğunda önbellekteki sayfa veya `/cevrimdisi` şablonu sunulur.
   - `Static assets` (CSS, JS, Fonts, Images): Cache-First / Stale-While-Revalidate.
   - Üçüncü taraf veya analitik istekleri asla önbelleğe alınmaz.

2. **Kurulum Deneyimi (`PwaInstallPrompt.astro`):**
   - **Android / Chromium:** `beforeinstallprompt` olayı dinlenerek kullanıcıya zarif bir yükleme kartı gösterilir.
   - **iOS Safari:** iOS tarayıcıları `beforeinstallprompt` desteklemediğinden, Safari'nin "Paylaş > Ana Ekrana Ekle" adımlarını gösteren rehber modal çekmecesi sunulur.

3. **Güvenlik Politikası (CSP):**
   - `vercel.json` içerisinde `worker-src 'self'` ve `manifest-src 'self'` direktifleri tanımlıdır.
   - `/sw.js` dosyası için `Cache-Control: public, max-age=0, must-revalidate` başlığı ile anında güncelleme garanti edilir.
