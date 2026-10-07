# SENİN MARKAN — MARKA KİMLİĞİ VE LOGO KULLANIM KILAVUZU

Bu doküman, **Senin Markan** dijital ürün stüdyosunun özgün marka kimliğini, logo anatomisini, renk sistemini ve dijital varlık standartlarını tanımlar.

---

## 1. MARKA KONSEPTİ VE VİZYONU

- **Marka Adı:** Senin Markan
- **Alt Başlık:** Dijital Ürün Stüdyosu
- **Görsel Mark:** Kapalı kapı / vitrin kemeri (cyan -> mavi -> mor gradyan çizgi konturu) + merkezinde parlayan fuşya-mor nokta.
- **Tipografi:** Manrope; "Senin" (500/Medium, soft slate) + "Markan" (800/ExtraBold, saf beyaz).
- **Temel Vaat:** Esnaf ve yerel işletmelere özel web sitesi, online sipariş, randevu ve operasyon yönetim altyapıları. Mülkiyeti tamamen işletmeye ait, aracı platform komisyonlarından bağımsız modern sistemler.
- **Tasarım Felsefesi:** Disiplinli modernlik, yüksek kontrast (WCAG AAA), sıfır stok illüstrasyon, sıfır emoji, sıfır sahte metrik.

> [!NOTE]
> **Yasal Tescil Notu:** "Senin Markan" ibaresi ve marka markının TÜRKPATENT resmi marka tescil sorgusu ve başvurusu kullanıcı tarafından yapılacaktır.

> [!IMPORTANT]
> **Küp & Monogram Yasağı:** Eski izometrik küp formu ve kutu içine hapsedilmiş "SM" harf monogramı **kesinlikle kaldırılmıştır**. Marka kimliği; özgün vitrin kemeri, fuşya odak noktası ve saf Manrope tipografisinden oluşur.

---

## 2. MARKA KAYNAK VE TÜREV DOSYALARI

Tüm vektör kaynaklar `public/brand-src/` ve repo kökündeki `brand-src/` dizininde saklanır:

| Dosya | Format | Açıklama |
| :--- | :--- | :--- |
| `logo-icon.svg` | SVG (512x512) | Vitrin kemeri + fuşya-mor nokta stüdyo markı |
| `logo-horizontal.svg` | SVG (971x256) | Koyu zemin için yatay birleşik logo (Mark + Wordmark) |
| `logo-horizontal-onlight.svg` | SVG (971x256) | Açık zemin için yatay birleşik logo |
| `logo-stacked.svg` | SVG (640x640) | Koyu zemin için dikey ortalı logo |
| `logo-stacked-onlight.svg` | SVG (640x640) | Açık zemin için dikey ortalı logo |
| `logo-mono-white.svg` | SVG (512x512) | Tek renk saf beyaz logo markı |
| `logo-mono-black.svg` | SVG (512x512) | Tek renk saf siyah logo markı |
| `logo-mono-white-horizontal.svg`| SVG | Tek renk beyaz yatay logo |
| `logo-mono-black-horizontal.svg`| SVG | Tek renk siyah yatay logo |
| `logo-favicon.svg` | SVG (512x512) | Küçük boyutlar için optimize edilmiş favicon |
| `logo-app-icon.svg` | SVG (1024x1024)| Opak zeminli PWA uygulama ikonu |
| `logo-maskable.svg` | SVG (512x512) | Android Adaptive %80 güvenli alan maskable ikonu |

Referans bitmap çıktıları `tools/brand/` altında arşivlenmiştir.

### Otomasyon Hattı (`npm run brand`)
`scripts/build-brand.mjs` betiği kaynak SVG'leri okur ve `sharp` motoruyla `public/` altına derler:
- `public/favicon.svg`
- `public/favicon.ico` (16x16, 32x32, 48x48 çoklu katmanlı)
- `public/apple-touch-icon.png` (180x180, opak `#0B1630` zemin)
- `public/icon-192.png` (192x192)
- `public/icon-512.png` (512x512)
- `public/icon-maskable-512.png` (512x512, %80 güvenli alan)
- `public/og-image.png` (1200x630, sosyal medya önizlemesi)

Tazelik kontrolü `npm run check:brand` (`scripts/check-brand-fresh.mjs`) ile prebuild/CI aşamasında otomatik doğrulanır.

---

## 3. LOGO VARYANTLARI VE BİLEŞEN KULLANIMI

Sitedeki tüm logo kullanımları `BrandLogo.astro` tek kaynak bileşeninden yönetilir:

```astro
---
import BrandLogo from '../components/BrandLogo.astro';
---

<!-- Yatay Standart Header Logosu (Animasyonlu) -->
<BrandLogo variant="horizontal" size="md" animate={true} />

<!-- Yalnızca Mark İkonu (Demo barı, mobilde dar alanlar) -->
<BrandLogo variant="icon" size="sm" isLink={false} />

<!-- Dikey Ortalı Büyük Logo (Footer veya özel karşılama) -->
<BrandLogo variant="stacked" size="lg" />

<!-- Monokrom Beyaz Logo -->
<BrandLogo variant="mono" size="md" />
```

### Boyut Skalası
- **`sm`**: İkon 28px (`h-7 w-7`), Başlık 14px, Rozet 9px.
- **`md`**: İkon 32px (`h-8 w-8`), Başlık 16px, Rozet 10px. (Standart Header/Footer)
- **`lg`**: İkon 40px (`h-10 w-10`), Başlık 18px, Rozet 12px.
- **`xl`**: İkon 56px (`h-14 w-14`), Başlık 24px, Rozet 12px.

---

## 4. GÜVENLİ ALAN VE MİNİMUM BOYUTLAR

- **Koruma Alanı (Clear Space):** Logonun etrafında en az mark ikonunun yüksekliğinin yarısı (`0.5X`) kadar boşluk bırakılmalıdır. Bu alana hiçbir metin veya grafik giremez.
- **Minimum Dijital Boyutlar:**
  - `horizontal` logo: En az 140px genişlik
  - `icon` markı: En az 20px genişlik / yükseklik
  - Favicon: 16x16px (vektör veya raster)
- **Maskable Güvenli Alan:** Android Adaptive Icons için logonun tüm aktif görsel öğeleri `512x512` tuvalin merkezindeki `%80` çaplı (`410px`) dairesel güvenli alan içinde kalmalıdır (kenarlardan en az %10/51px boşluk).

---

## 5. RENK SİSTEMİ VE GRADİYANLAR

| Rol | Renk Kodu | CSS Değişkeni / Tailwind |
| :--- | :--- | :--- |
| **Kemer Kontur Başlangıcı (Cyan)** | `#22D3EE` | `text-cyan-400` |
| **Kemer Kontur Ortası (Mavi)** | `#4F7CFF` | `text-blue-500` |
| **Kemer Kontur Bitişi (Mor)** | `#8B5CF6` | `text-purple-500` |
| **İç Odak Noktası (Fuşya)** | `#D946EF` | `text-fuchsia-500` |
| **Derin Arka Plan** | `#070B14` | `--bg`, `bg-[#070B14]` |
| **Kart & Yüzey** | `#0D1424` | `--surface`, `bg-[#0D1424]` |
| **Metin Ana** | `#FFFFFF` | `text-white` |
| **Metin İkincil** | `#94A3B8` | `text-slate-400` |

---

## 6. KESİN YASAKLAR

1. ❌ Logoyu en-boy oranı dışında sündürmek, basıklaştırmak veya uzatmak.
2. ❌ Marka gradyanı haricinde keyfi renkler atamak.
3. ❌ Eski izometrik küp veya kutu içi "SM" monogramını tekrar kullanmak.
4. ❌ Logoya ağır damla gölgeler (`drop-shadow`) veya kalın dış konturlar eklemek.
5. ❌ Kontrastsız zeminler üzerine okunaksız bindirmek.
6. ❌ Logo tipografisini sistem yazı tipleriyle değiştirmek (Manrope 500 ve 800 zorunludur).
