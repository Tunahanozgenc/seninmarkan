# Senin Markan — İçerik ve Dürüstlük Kuralları (Content Rules)

Bu doküman, **Senin Markan** projesindeki metin, iddia, pazarlama ve iletişim içeriklerinin uyması zorunlu standartlarını belirler. Projedeki tüm içerikler otomatik linterlar (`check-content-claims.mjs`, `check-no-pii.mjs`, `check-encoding.mjs`) tarafından denetlenir.

---

## 1. Temel İlkeler

1. **Sıfır Sahte Veri ve Sayı:**
   - Asla yapay sayaçlar ("500+ mutlu müşteri", "10.000+ sipariş"), uydurma ödüller veya hayali başarı istatistikleri kullanılamaz.
   - Doğrulanmamış başarı hikayeleri, sahte müşteri yorumları (testimonials) veya sertifikalar kesinlikle yasaktır.

2. **Sıfır Stok İnsan İllüstrasyonu:**
   - Gerçek dışı stok insan çizimleri, jenerik avatar kalabalığı yerine somut arayüz önizlemeleri, iş akışı şemaları ve tipografik hiyerarşi tercih edilir.

3. **Sıfır Emoji Kuralı:**
   - Kod tabanı, dokümantasyon, sayfa içerikleri ve arayüzlerde hiçbir emoji kullanılmaz.
   - Görsel vurgular için `@fontsource` yazı tipleri, mikro-animasyonlar, HSL renk paletleri ve `Icon.astro` SVG ikonları kullanılır.

4. **Sıfır Süre ve Kesin Fiyat Vaadi:**
   - "24 saatte teslim", "1 günde hazır", "en ucuz fiyat garantisi" gibi gerçek dışı iddialar yasaktır.
   - Doğru ifade: *"Kapsam, fiyat ve takvim ücretsiz ön analizin ardından netleşir."*

5. **Şeffaf İletişim Politikası:**
   - Pazarlama sitesinde veya demolarda rastgele uydurulmuş telefon, WhatsApp veya e-posta numaraları gösterilmez.
   - Konfigürasyon bayrağı boş bırakıldığında (`PHONE_DISPLAY = ''`) ilgili arayüz elemanı koşullu olarak hiç render edilmez.

---

## 2. Yasaklı Kelime ve İddia Listesi

Aşağıdaki kalıplar `scripts/check-content-claims.mjs` tarafından taranır ve CI/prebuild aşamasında build'i durdurur:

| Kategori | Yasaklı İfadeler | Kabul Edilen Alternatif |
| :--- | :--- | :--- |
| **Hız / Süre** | "anında", "dakikalar içinde", "24 saatte hazır", "hemen teslim" | "Şeffaf çalışma takvimi ön analizde netleşir" |
| **Garanti** | "%100 garanti", "kesin sonuç", "hata payı sıfır" | "Test edilmiş ve doğrulanmış arayüzler" |
| **Yapay Aciliyet** | "son 3 koltuk", "fırsatı kaçırma", "hemen tükeniyor" | "Müsaitlik ve randevu durumu canlı gösterilir" |
| **Tıbbi / İddialı** | "mucizevi", "şifalı", "ağrısız kesin tedavi", "FDA/Sağlık Bakanlığı onaylı" | "Ön görüşme ve danışma randevusu" |
| **Kuyumcu / Kur** | "kesin kur tahmini", "garantili yatırım kazancı" | "Serbest piyasa anlık gösterge kurları" |

---

## 3. Türkçeleştirme ve Tipografi Standartları

1. **Kesme İşaretleri ve İmlâ:**
   - Türk Dil Kurumu standartlarına uygun imlâ; doğru kesme işaretleri (`'`), tırnaklar ve noktalama.
   - Büyük harflerde Türkçe karakter desteği (`İ`, `I`, `Ş`, `Ğ`, `Ü`, `Ö`, `Ç`).
2. **Karakter Kodlaması:**
   - Tüm dosyalar UTF-8 (BOM'suz) olarak kaydedilir.
   - `check-encoding.mjs` aracı her prebuild adımında dosyaların UTF-8 bütünlüğünü garanti eder.
3. **Dokunmatik Alanlar:**
   - Tüm interaktif tıklama hedefleri mobil cihazlarda minimum 44x44px boyutunda olmalıdır.
