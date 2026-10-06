# SENİN MARKAN — MARKA KİMLİĞİ VE LOGO KULLANIM KILAVUZU

Bu doküman, **Senin Markan** dijital ürün stüdyosunun marka kimliğini, logo mimarisini, renk paletini ve dijital varlık standartlarını tanımlar.

---

## 1. MARKA KONSEPTİ VE VİZYONU

- **Marka Adı:** Senin Markan
- **Alt Başlık:** Dijital Ürün Stüdyosu
- **Temel Vaat:** Esnaf ve yerel işletmelere özel web sitesi, online sipariş, randevu ve operasyon yönetim altyapıları. Mülkiyeti tamamen işletmeye ait, aracı platform komisyonlarından bağımsız modern sistemler.
- **Tasarım Felsefesi:** Disiplinli modernlik, yüksek kontrast (AA/AAA), Aurora prizmatik gradyanlar, sıfır stok illüstrasyon, sıfır emoji, sıfır sahte metrik.

> [!IMPORTANT]
> **Monogram Yasağı:** Logo tasarımında kutu içine hapsedilmiş "SM" harf monogramı **kesinlikle kullanılmaz**. Marka kimliği; prizmatik geometri, apex mimarisi ve saf Manrope tipografisinden oluşur.

---

## 2. MARKA KAYNAK VE TÜREV DOSYALARI

Tüm vektör kaynaklar `public/brand-src/` dizininde saklanır:

| Dosya | Format | Açıklama |
| :--- | :--- | :--- |
| `logo-icon.svg` | SVG (512x512) | Prizmatik apex stüdyo markı |
| `logo-horizontal.svg` | SVG (320x64) | Yatay birleşik logo (Mark + Wordmark) |
| `logo-stacked.svg` | SVG (256x160) | Dikey ortalı logo |
| `logo-mono-white.svg` | SVG (512x512) | Tek renk saf beyaz logo markı |
| `logo-mono-black.svg` | SVG (512x512) | Tek renk saf siyah logo markı |
| `logo-favicon.svg` | SVG (64x64) | Küçük boyutlar için kalınlaştırılmış favicon |
| `logo-app-icon.svg` | SVG (512x512) | Koyu opak zeminli PWA uygulama ikonu |
| `logo-maskable.svg` | SVG (512x512) | Android Adaptive %80 güvenli alan maskable ikonu |

### Otomasyon Hattı (`npm run brand`)
`scripts/build-brand.mjs` betiği kaynak SVG'leri okur ve `sharp` motoruyla `public/` altına derler:
- `public/favicon.svg`
- `public/favicon.ico` (16x16, 32x32, 48x48 çoklu katmanlı)
- `public/apple-touch-icon.png` (180x180, opak `#070B14` zemin)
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

<!-- Yatay Standart Header Logosu -->
<BrandLogo variant="horizontal" size="md" />

<!-- Yalnızca Mark İkonu (Demo barı, mobilde dar alanlar) -->
<BrandLogo variant="icon" size="sm" isLink={false} />

<!-- Dikey Ortalı Büyük Logo (Footer veya özel karşılama) -->
<BrandLogo variant="stacked" size="lg" />

<!-- Monokrom Beyaz Logo -->
<BrandLogo variant="mono" size="md" />
```

### Boyut Skalası
- **`sm`**: İkon 24px (`h-6 w-6`), Başlık 14px, Rozet 9px.
- **`md`**: İkon 32px (`h-8 w-8`), Başlık 16px, Rozet 10px. (Standart Header/Footer)
- **`lg`**: İkon 40px (`h-10 w-10`), Başlık 18px, Rozet 12px.
- **`xl`**: İkon 56px (`h-14 w-14`), Başlık 24px, Rozet 12px.

---

## 4. GÜVENLİ ALAN VE MİNİMUM BOYUTLAR

- **Koruma Alanı (Clear Space):** Logonun etrafında en az mark ikonunun yüksekliğinin yarısı (`0.5X`) kadar boşluk bırakılmalıdır. Bu alana hiçbir metin veya grafik giremez.
- **Minimum Dijital Boyutlar:**
  - `horizontal` logo: En az 160px genişlik
  - `icon` markı: En az 20px genişlik / yükseklik
  - Favicon: 16x16px (vektör veya raster)
- **Maskable Güvenli Alan:** Android Adaptive Icons için logonun tüm aktif görsel öğeleri `512x512` tuvalin merkezindeki `410px` çaplı dairesel güvenli alan içinde kalmalıdır (kenarlardan en az %10/51px pay).

---

## 5. RENK SİSTEMİ VE TOKENLAR

Marka renkleri, `src/styles/global.css` tasarım tokenlarıyla birebir eşleşir:

| Rol | Renk Kodu | CSS Değişkeni / Tailwind |
| :--- | :--- | :--- |
| **Aurora Blue (Ana)** | `#3B82F6` | `--color-blue-500`, `text-blue-500` |
| **Aurora Indigo** | `#6366F1` | `--color-indigo-500`, `text-indigo-500` |
| **Aurora Purple** | `#8B5CF6` | `--color-purple-500`, `text-purple-500` |
| **Vurgu Altın (Önerilen)**| `#E9B949` | `--color-amber-400`, `text-[#E9B949]` |
| **Derin Arka Plan** | `#070B14` | `--bg`, `bg-[#070B14]` |
| **Kart & Yüzey** | `#0D1424` | `--surface`, `bg-[#0D1424]` |
| **Metin Ana** | `#FFFFFF` | `text-white` |
| **Metin İkincil** | `#94A3B8` | `text-slate-400` |

---

## 6. KESİN YASAKLAR

1. ❌ Logoyu en-boy oranı dışında sündürmek, basıklaştırmak veya uzatmak.
2. ❌ Aurora gradyan renkleri haricinde rastgele renkler atamak.
3. ❌ Kutu içine "SM" harf monogramı yerleştirmek.
4. ❌ Logoya ağır damla gölgeler (`drop-shadow`) veya kalın dış konturlar eklemek.
5. ❌ Kontrastsız açık renkli veya karmaşık desenli zeminler üzerine renksiz bindirmek.
6. ❌ Logo tipografisini sistem yazı tipleriyle (Arial, Times vb.) değiştirmek (Manrope zorunludur).
