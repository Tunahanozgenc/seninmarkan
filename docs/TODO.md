# Senin Markan — Proje Geliştirme Yol Haritası & Durum (TODO)

Bu doküman, projenin tamamlanan fazlarını ve devam eden kalite/doğrulama hedeflerini listeler.

---

## Tamamlanan Fazlar

- [x] **Faz 0: Durum & Karakter Kodlama Denetimi**
  - Tüm depoda 0 encoding ihlali sağlandı (BOM'suz UTF-8).
  - `check-encoding.mjs` koruması kuruldu.

- [x] **Faz 1: Kök Neden Denetimi (Tailwind & CSS)**
  - Statik taranabilir Tailwind sınıfları doğrulandı.
  - `check-css-classes.mjs` aracı geliştirildi.

- [x] **Faz 2: Mobil Yazı ve Rozet İyileştirmeleri**
  - 320px ve 360px ekranlarda sıfır metin taşması veya rozet çakışması.
  - No-wrap rozet standartları uygulandı.

- [x] **Faz 3: Hero Yeniden Tasarımı**
  - 3 adımlı hikaye akışı kurgulandı.
  - 6 sektörü kapsayan roving tabindex klavye erişilebilirliği eklendi.

- [x] **Faz 4: Özgün Marka Kimliği & Sıfır Vendor İzi**
  - Sharp tabanlı marka üretim boru hattı kuruldu (`scripts/build-brand.mjs`).
  - `BrandLogo.astro` tek kaynak yapıldı; tüm vendor sızıntıları temizlendi.

- [x] **Faz 5: Paket Kartları Mimarisi**
  - Standart anatomili paket kartları, 19.2px rozet boşlukları ve şeffaf sorumluluk sınırları.

- [x] **Faz 6: Demolarda Mobil Mükemmelleştirme**
  - 56px yüzen alt araç çubuğu (`DemoBottomToolbar.astro`).
  - Sektör ve özelleştirme alt çekmeceleri (`DemoSectorsSheet.astro`, `DemoCustomizeDrawer.astro`).
  - Sanal klavye açılışında gizlenme (`window.visualViewport`).
  - 54 mobil ekran görüntüsü ve 6 demo e2e testi (0 hata).

- [x] **Faz 7: Teklif Sihirbazı Modüler Parçalanması**
  - `src/data/wizard/steps.ts`: 9 adım ve tutarlı "Emin değilim" desteği.
  - `src/lib/wizard/recommend.ts`: Saf kural tabanlı öneri motoru.
  - `src/lib/wizard/state.ts`: Bellek-içi durum ve URL senkronizasyonu.
  - `src/components/wizard/*`: 6 bağımsız alt bileşen (hepsi <= 400 satır).
  - %100 birim test kapsamı (`recommend.test.ts`, `wizard-state.test.ts`).

- [x] **Faz 8: PWA Android & iOS Standalone**
  - Statik vanilla Service Worker (`public/sw.js`, 1.27 KB gzip).
  - Çevrimdışı geri çekilme sayfası (`src/pages/cevrimdisi.astro`, noindex).
  - Android `beforeinstallprompt` ve iOS Safari "Ana Ekrana Ekle" rehberi (`PwaInstallPrompt.astro`).
  - CSP politikası (`worker-src 'self'`, `manifest-src 'self'`).

- [x] **Faz 9: Kod Kalitesi, Mimari & Dokümantasyon**
  - Bütünlük denetimleri ve güncellenmiş mimari rehberleri.
  - `README.md`, `docs/ARCHITECTURE.md`, `docs/CONTENT-RULES.md`, `docs/DECISIONS.md`, `docs/TODO.md`.

---

- [x] **Faz 10: Final Doğrulama & Kanıtlı Rubric**
  - Otomatik SEO denetimi (`scripts/audit-seo-pages.mjs`): 20 sayfanın tümü 0 hata ile geçti (tekil title, description, tek H1, tekil ID'ler, kanonik bağlantılar).
  - Playwright E2E paketi (`tests/e2e/mobile-text-badges.test.mjs` & `scripts/test-e2e-demolar.mjs`): 6 demo x 7 viewport x 2 yazı boyutu (0 hata).
  - Vitest birim testleri (17 dosya, 75 test): %100 geçti.
  - Sıkı kırmızı çizgiler: 0 encoding ihlali, 0 PII sızıntısı, 0 asılsız iddia, 0 eksik CSS sınıfı, 0 storage/çerez kullanımı, 0 harici framework bağımlılığı.
