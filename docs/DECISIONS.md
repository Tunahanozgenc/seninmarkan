# Senin Markan — Mimari Karar Kayıtları (Architectural Decision Records)

Bu doküman, projede alınan stratejik mimari kararları, alternatifleri ve gerekçelerini kayıt altına alır.

---

## ADR 001: Astro Statik Site Üretimi (SSG) ve Sıfır Ağır Çerçeve

- **Durum:** Kabul Edildi
- **Tarih:** 2026-10
- **Bağlam:** Kurumsal pazarlama sitesi ve sektörel interaktif demoların en yüksek Core Web Vitals performansına ve sıfır JavaScript yükü ile anında açılışa sahip olması gerekiyordu.
- **Karar:** React, Vue, Svelte, Framer Motion, GSAP veya Three.js istemci çalışma zamanı paketlerine dahil edilmedi. Statik Astro SSG ve saf Vanilla TypeScript tercih edildi.
- **Sonuç:** İlk yükleme süresi <100ms, sıfır hidrasyon gecikmesi, 0 JavaScript bağımlılık kırılganlığı.

---

## ADR 002: Sıfır Çerez ve Bellek-İçi (In-Memory) Durum Mimarisi

- **Durum:** Kabul Edildi
- **Tarih:** 2026-10
- **Bağlam:** Kullanıcı gizliliği, KVKK/GDPR uyumluluğu ve sıfır çerez uyarısı (cookie banner) ihtiyacı.
- **Karar:** `localStorage`, `sessionStorage`, `document.cookie` ve `IndexedDB` kullanımı kesin olarak yasaklandı. Demolar ve teklif sihirbazı durumunu yalnızca çalışma zamanı tarayıcı belleğinde (`in-memory`) tutar; paylaşılabilirlik için URL query string (`location.search`) kullanılır.
- **Sonuç:** Kullanıcı hiçbir zaman çerez onayıyla rahatsız edilmez; hiçbir kişisel veri kalıcı depolanmaz; tam gizlilik sağlanır.

---

## ADR 003: Özgün Marka Boru Hattı ve Sıfır Vendor İzi

- **Durum:** Kabul Edildi
- **Tarih:** 2026-10
- **Bağlam:** Harici şablon veya vendor izlerinin (örn: vercel.app, hazır monogram kutuları, üçüncü taraf şablon logoları) tamamen temizlenmesi.
- **Karar:** `sharp` motoru ile tek SVG kaynaktan (`public/favicon.svg`) tüm platform ikonları (`favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `og-image.png`) otomatik üretildi. Tek kaynak `BrandLogo.astro` oluşturuldu.
- **Sonuç:** Dağıtımda sıfır vendor kalıntısı, %100 özgün kurumsal marka kimliği.

---

## ADR 004: Teklif Sihirbazının Modüler Parçalanması (<= 400 Satır Kuralı)

- **Durum:** Kabul Edildi
- **Tarih:** 2026-10
- **Bağlam:** `QuoteWizard.astro` dosyasının 1500+ satıra ulaşarak bakım ve test edilebilirliğini yitirmesi.
- **Karar:** Sihirbaz katmanlara ayrıldı:
  - `src/data/wizard/steps.ts`: Soru ve seçenek tanımları
  - `src/lib/wizard/recommend.ts`: Saf kural tabanlı öneri motoru
  - `src/lib/wizard/state.ts`: Bellek durumu ve URL senkronizasyonu
  - `src/lib/wizard/client.ts`: İstemci animasyon ve DOM yöneticisi
  - `src/components/wizard/*`: Ray, kart, ızgara, özet paneli, mobil çekmece ve iletişim adımı alt bileşenleri.
- **Sonuç:** Tüm dosyalar <= 400 satır bütçesine oturtuldu; öneri motoru %100 birim test kapsamına alındı.

---

## ADR 005: Statik Vanilla PWA ve Çevrimdışı Geri Çekilme

- **Durum:** Kabul Edildi
- **Tarih:** 2026-10
- **Bağlam:** Mobil kullanıcıların siteyi yerel uygulama akıcılığında ana ekranlarına ekleyebilmesi ve internet kesildiğinde zarif bir deneyim yaşaması.
- **Karar:** Boyutu <= 3KB gzip olan hafif bir statik service worker (`public/sw.js`) yazıldı. Gezinme istekleri Network-First ile çalışır; bağlantı koptuğunda `/cevrimdisi` sayfası sunulur. Android için `beforeinstallprompt`, iOS Safari için adım adım ana ekrana ekleme rehberi entegre edildi.
- **Sonuç:** Hem Android hem iOS standalone PWA desteği, kesintisiz çevrimdışı fallback.

---

## ADR 006: 400 Satır Dosya Boyutu Sınırı

- **Durum:** Kabul Edildi
- **Tarih:** 2026-10
- **Karar:** Yeni oluşturulan veya refaktör edilen tüm bileşen, yardımcı ve veri dosyaları maksimum 400 satır sınırına uymalıdır. Tek bir dosyanın birden fazla sorumluluğu üstlenmesi engellenir.
- **Sonuç:** Kod okunabilirliği, eşleme kolaylığı ve hata ayıklama hızı maksimize edildi.
