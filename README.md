# Senin Markan

Yerel işletmeler ve esnaflar için modern, yüksek performanslı ve dönüştürücü web çözümleri.

Bu depo, **Senin Markan** kurumsal web platformunu, 6 farklı sektöre özel interaktif demoları ve modüler teklif sihirbazını barındıran Astro tabanlı bir web uygulamasıdır.

---

## Temel İlkeler ve Tavizsiz Kurallar

- **Sıfır Sahte Veri:** Uydurma müşteri yorumları, sahte sayaçlar, gerçek dışı ödüller veya sertifikalar kesinlikle bulunmaz.
- **Sıfır Stok İnsan Çizimi:** Jenerik stok avatarlar veya soyut illüstrasyonlar yerine somut arayüz önizlemeleri ve net tipografi kullanılır.
- **Sıfır Çerez ve Kalıcı Depolama:** Sitede ve demolarda `localStorage`, `sessionStorage`, `document.cookie` ve `IndexedDB` kullanılmaz. Durum yönetimi tamamen tarayıcı belleğindedir (in-memory state).
- **Sıfır Süre ve Kesin Fiyat Vaadi:** *"Kapsam, fiyat ve takvim ücretsiz ön analizin ardından netleşir."* ilkesi esastır.
- **Sıfır Emoji:** Kod tabanında, dokümantasyonda ve kullanıcı arayüzlerinde hiçbir emoji kullanılmaz.
- **UTF-8 Karakter Bütünlüğü:** Tüm dosyalar BOM'suz UTF-8 kodlamasında tutulur; otomatik denetleyici ile taranır.

---

## Teknoloji Yığını

- **Çatı:** Astro (Static Site Generation / SSG)
- **Stil:** Tailwind CSS v4 + Vanilla CSS (Design System v3)
- **Tip Güvenliği:** TypeScript (Strict Mode)
- **Animasyon:** Motion + CSS Donanım Hızlandırmalı Geçişler
- **Tipografi:** `@fontsource-variable/inter`, `@fontsource-variable/manrope` (Kendi sunucumuzdan servis)
- **Test:** Vitest (Birim Testleri) + Playwright (Çoklu Cihaz ve E2E Testleri)
- **PWA:** Vanilla Service Worker (Statik, Network-First Gezinme, Çevrimdışı Desteği)

---

## Dizin Yapısı

```text
seninmarkan/
├── public/                    # Statik varlıklar, ikonlar, manifest ve sw.js
├── src/
│   ├── components/            # Yeniden kullanılabilir Astro arayüz bileşenleri
│   │   ├── demo/              # Sektörel demoların paylaşılan araç çubuğu ve çekmeceleri
│   │   ├── wizard/            # Teklif sihirbazı alt bileşenleri (hepsi <= 400 satır)
│   │   └── BrandLogo.astro    # Tek kaynak SVG marka logosu
│   ├── config/                # Site, navigasyon ve çözüm tanımları
│   ├── data/
│   │   ├── demo/              # 6 sektörün tip-güvenli kurgusal veri modelleri
│   │   └── wizard/            # 9 adımlı sihirbaz soru ve seçenek havuzu
│   ├── layouts/               # Layout.astro ve DemoShell.astro
│   ├── lib/
│   │   ├── demo/              # Demo matematik, tarih, a11y ve ICS motorları
│   │   └── wizard/            # Teklif öneri motoru, bellek durumu ve istemci yöneticisi
│   ├── pages/                 # Sayfa rotaları (demolar, teklif, hizmetler, paketler vb.)
│   └── styles/                # Global CSS ve tasarım sistemi değişkenleri
├── scripts/                   # Prebuild/Postbuild otomatik denetim koruyucuları
├── docs/                      # Mimari, içerik kuralları, kararlar ve yol haritası
└── tests/                     # Birim ve E2E test paketleri
```

---

## Geliştirme Komutları

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat (localhost:4321)
npm run dev

# Arka planda dev sunucusu başlat (AGENTS.md kuralı)
astro dev --background

# Marka ikonlarını ve türevlerini üret (sharp tabanlı)
npm run brand

# Birim testlerini çalıştır (Vitest)
npm run test:unit

# E2E demo testlerini çalıştır (Playwright - 6 demo, 7 viewport)
npm run test:e2e

# Tip denetimi yap
npm run typecheck

# Üretim derlemesi (Prebuild + Build + Postbuild kontrolleri)
npm run build

# Tek komutla tam doğrulama (Typecheck + Unit + Build + E2E + Guards)
npm run verify
```

---

## Otomatik Denetim Korumaları (Guards)

Build öncesinde ve sonrasında otomatik çalışan denetim araçları:

1. `check-encoding.mjs`: Dosyaların BOM'suz UTF-8 kodlamasında olduğunu doğrular.
2. `check-brand-fresh.mjs`: Marka türev dosyalarının (`favicon.ico`, `icon-192.png` vb.) güncelliğini denetler.
3. `check-no-pii.mjs`: Kaynak kodda ve build çıktısında gerçek telefon, e-posta veya kişisel veri sızıntılarını engeller.
4. `check-content-claims.mjs`: Yasaklı süre vaatlerini, abartılı iddiaları ve sahte beyanları engeller.
5. `check-css-classes.mjs`: Dinamik sınıf birleştirmelerini ve derlenmiş CSS'te eksik Tailwind sınıflarını yakalar.

---

## Dokümantasyon Bağlantıları

- [Mimari Rehberi (docs/ARCHITECTURE.md)](docs/ARCHITECTURE.md)
- [İçerik ve Dürüstlük Kuralları (docs/CONTENT-RULES.md)](docs/CONTENT-RULES.md)
- [Mimari Karar Kayıtları (docs/DECISIONS.md)](docs/DECISIONS.md)
- [Yol Haritası ve Görevler (docs/TODO.md)](docs/TODO.md)
- [Marka Kılavuzu (docs/BRAND.md)](docs/BRAND.md)
