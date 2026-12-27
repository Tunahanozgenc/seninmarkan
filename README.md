# Senin Markan

Yerel işletmeler ve esnaflar için modern, yüksek performanslı web sistemleri, 6 farklı sektöre özel interaktif demolar ve modüler teklif sihirbazı.

**Canlı Site:** [seninmarkan.vercel.app](https://seninmarkan.vercel.app/)

---

## Öne Çıkan Özellikler

- **Obsidian & Champagne-Gold Marka Kimliği:** Vektörel SM portal mührü, çok boyutlu favicon/PWA ikon paketi ve otomatik `og-image.png` üretim hattı (`npm run brand`).
- **Sektör Duyarlı Three.js WebGL Sahnesi:** Hero arka planında LCP bloklamayan, seçilen sektöre göre ışık rengini yumuşak geçişle değiştiren 3B mimari prizma sahnesi (`HeroThreeBackdrop.astro`).
- **6 İnteraktif Sektör Demosu:**
  - `/demolar/berber` — Randevu, personel seçimi ve yönetim paneli
  - `/demolar/guzellik-merkezi` — Uzman ve hizmet seçimli randevu akışı
  - `/demolar/restoran` — Salon planı, masa seçimi ve rezervasyon paneli
  - `/demolar/kuyumcu` — Ürün kataloğu, gramaj hesaplama ve teklif akışı
  - `/demolar/emlak` — Filtrelenebilir portföy, kredi hesaplayıcı ve yer gösterme
  - `/demolar/yoresel-urunler` — Katalog, gramaj seçimi ve sipariş akışı
- **Çift Görünümlü Teklif Sihirbazı (`/teklif`):** Adım adım kapsam belirleme ve özet ekranı.
- **Katı Kalite ve Güvenlik Kapıları:** Otomatik UTF-8 kontrolü, PII taraması, içerik/iddia denetimi, CSS sınıf bütünlüğü, SEO ve favicon denetimleri (`prebuild` / `postbuild`).

## Temel İlkeler

- **Sıfır Sahte Veri:** Uydurma yorum, sayaç veya doğrulanmamış ödül yer almaz.
- **Sıfır Çerez ve Kalıcı Depolama:** `localStorage`, `sessionStorage`, `document.cookie` ve `IndexedDB` kullanılmaz; durum yalnızca bellek içindedir.
- **Sıfır Emoji:** Kod tabanında, arayüzde ve dokümantasyonda emoji kullanılmaz.

## Teknoloji Yığını

- **Çatı:** Astro 7 (Static Site Generation)
- **3B Sahne:** Three.js (gecikmeli istemci yüklemesi, `prefers-reduced-motion` ve `lite-mode` uyumlu)
- **Stil:** Tailwind CSS v4 + CSS Design Tokens
- **Tip Güvenliği:** TypeScript (Strict)
- **Tipografi:** Manrope Variable, Inter Variable, Instrument Serif Italic
- **Test ve Denetim:** Vitest + Playwright + özel Node kalite scriptleri

## Yerel Geliştirme ve Doğrulama

```bash
npm install
npm run brand      # Marka SVG/PNG/ICO ve OG görselini üretir
npm run dev        # Geliştirme sunucusunu başlatır
npm run typecheck  # Astro & TypeScript denetimi
npm test           # Birim testleri (Vitest)
npm run build      # Tüm prebuild/postbuild kalite kapılarıyla derleme
```
