/**
 * SENİN MARKAN — YETENEKLERİN TEK KAYNAĞI (capabilities.ts)
 *
 * Her yetenek projeye göre kurulur. Hiçbir özellik otomatik dahil değildir.
 * status:
 *   'standard'  → Paketin temel kapsamı
 *   'option'    → İsteğe bağlı; projeye göre kurulur, ön analizde netleşir
 *   'separate'  → Ayrı proje (native mobil vb.)
 */

export type CapabilityStatus = 'standard' | 'option' | 'separate';

export interface Capability {
  id: string;
  label: string;               // UI'da gösterilen kısa etiket
  status: CapabilityStatus;
  note?: string;               // Açıklama baloncuğu/dipnot
  category: CapabilityCategory;
}

export type CapabilityCategory =
  | 'foundation'   // Temel web altyapısı
  | 'content'      // İçerik yönetimi
  | 'channel'      // Talep/iletişim kanalları
  | 'booking'      // Randevu / rezervasyon
  | 'ecommerce'    // Sipariş / ödeme
  | 'marketing'    // SEO / analitik / sosyal
  | 'mobile'       // PWA / Native
  | 'integration'; // Entegrasyon / özel

// -----------------------------------------------------------------------
// STATUS ETİKETLERİ (bileşenlerde kullanılır)
// -----------------------------------------------------------------------
export const STATUS_LABELS: Record<CapabilityStatus, string> = {
  standard:  'Standart',
  option:    'İsteğe bağlı',
  separate:  'Ayrı proje',
};

export const STATUS_DESCRIPTIONS: Record<CapabilityStatus, string> = {
  standard: 'Paketin temel kapsamında yer alır.',
  option:   'Projenize göre kurulur; ön analizde netleşir.',
  separate: 'Bağımsız proje kapsamında değerlendirilir; web paketine dahil değildir.',
};

// -----------------------------------------------------------------------
// YETENEKLER
// -----------------------------------------------------------------------
export const CAPABILITIES: Capability[] = [

  // — TEMEL ALTYAPI —
  { id: 'mobile-responsive',   label: 'Mobil uyumlu tasarım',          status: 'standard', category: 'foundation' },
  { id: 'ssl-hosting',         label: 'SSL ve hızlı barındırma',        status: 'standard', category: 'foundation' },
  { id: 'google-map',          label: 'Google Harita kaydı',            status: 'standard', category: 'foundation',
    note: 'İşletme adres bilgisi Google My Business üzerinden güncellenir.' },
  { id: 'seo-local',           label: 'Yerel SEO yapılandırması',       status: 'standard', category: 'foundation' },
  { id: 'analytics',           label: 'Ziyaretçi analitiği',            status: 'option',   category: 'marketing',
    note: 'Tercih ettiğiniz analitik aracı kurulur.' },

  // — İÇERİK YÖNETİMİ —
  { id: 'cms-text-photo',      label: 'Metin ve fotoğraf güncelleme',   status: 'standard', category: 'content' },
  { id: 'cms-product',         label: 'Ürün, fiyat ve stok yönetimi',   status: 'option',   category: 'content',
    note: 'Katalog ve yönetim gerektiren paketlerde yer alır.' },
  { id: 'cms-booking',         label: 'Randevu/rezervasyon takibi',     status: 'option',   category: 'content',
    note: 'İşletme Araçları paketinde standart; diğerlerinde eklenebilir.' },
  { id: 'blog',                label: 'Blog / duyuru sayfası',          status: 'option',   category: 'content' },
  { id: 'multilang',           label: 'Çoklu dil desteği',              status: 'option',   category: 'content',
    note: 'Ek dil başına ayrıca planlanır.' },

  // — TALEP / İLETİŞİM KANALLARI (müşteri seçer, kombinasyon olur) —
  { id: 'channel-form-email',  label: 'Talep formu + e-posta bildirimi', status: 'standard', category: 'channel' },
  { id: 'channel-whatsapp',    label: 'WhatsApp\'a yönlendirme',         status: 'option',   category: 'channel',
    note: 'Tıkla-yaz bağlantısı ve hazır mesaj; WhatsApp Business API entegrasyonu değildir.' },
  { id: 'channel-phone',       label: 'Telefon araması',                status: 'option',   category: 'channel' },
  { id: 'channel-panel',       label: 'Yönetim panelinde takip',        status: 'option',   category: 'channel',
    note: 'İşletme Araçları paketinde standart.' },

  // — RANDEVU / REZERVASYON —
  { id: 'booking-engine',      label: 'Randevu motoru',                 status: 'option',   category: 'booking',
    note: 'Personel, seans ve takvim yönetimi.' },
  { id: 'table-reservation',   label: 'Masa rezervasyonu',              status: 'option',   category: 'booking' },
  { id: 'deposit-booking',     label: 'Kapora ile randevu',             status: 'option',   category: 'booking',
    note: 'Online ödeme seçeneği gerektirir.' },

  // — SİPARİŞ / ÖDEME —
  { id: 'order-flow',          label: 'Sipariş ve talep akışı',         status: 'option',   category: 'ecommerce',
    note: 'Ürüne özel sipariş/talep akışı; ödeme yöntemi ayrıca belirlenir.' },
  { id: 'payment-none',        label: 'Ödeme almayacağım',              status: 'option',   category: 'ecommerce' },
  { id: 'payment-doorstep',    label: 'Kapıda ödeme',                   status: 'option',   category: 'ecommerce' },
  { id: 'payment-transfer',    label: 'Havale / EFT bilgisi',           status: 'option',   category: 'ecommerce' },
  { id: 'payment-instore',     label: 'Mağazada ödeme',                 status: 'option',   category: 'ecommerce' },
  { id: 'payment-deposit',     label: 'Kapora',                         status: 'option',   category: 'ecommerce' },
  { id: 'payment-online',      label: 'Online ödeme (tek sağlayıcı)',   status: 'option',   category: 'ecommerce',
    note: 'Sağlayıcı hesabı ve onay süreçleri sağlayıcıya ve işletmenin ticari yapısına bağlıdır. Online satış yapan işletmeler için mesafeli satış, iade ve KVKK metinleri işletmenin sorumluluğundadır.' },

  // — MARKETİNG —
  { id: 'qr-menu',             label: 'QR dijital menü',                status: 'option',   category: 'marketing' },
  { id: 'sms-notify',          label: 'SMS bildirimi',                  status: 'option',   category: 'marketing',
    note: 'Bildirim sağlayıcısı ücretleri ayrıdır.' },

  // — MOBİL —
  { id: 'pwa',                 label: 'Ana ekrana eklenebilir web (PWA)', status: 'option',  category: 'mobile',
    note: 'Mağaza uygulaması değildir. Bildirim ve bazı özellikler cihaza/tarayıcıya göre sınırlı olabilir.' },
  { id: 'native-android',      label: 'Native Android uygulaması',      status: 'separate', category: 'mobile',
    note: 'Ayrı proje kapsamı. Google Play mağaza hesabı ve onay süreçleri gereklidir.' },
  { id: 'native-ios',          label: 'Native iOS uygulaması',          status: 'separate', category: 'mobile',
    note: 'Ayrı proje kapsamı. Apple Developer hesabı ve onay süreçleri gereklidir.' },
  { id: 'native-flutter',      label: 'Android + iOS (Flutter)',        status: 'separate', category: 'mobile',
    note: 'Ayrı proje kapsamı. Her iki mağaza hesabı, onay süreçleri ve bakım gerektirir.' },

  // — ENTEGRASYON —
  { id: 'crm-integration',     label: 'CRM / muhasebe entegrasyonu',    status: 'option',   category: 'integration',
    note: 'Özel entegrasyon kapsamı; ön analizde ayrıca değerlendirilir.' },
  { id: 'custom-system',       label: 'Özel sistem ve mimari',          status: 'separate', category: 'integration',
    note: 'Standart paket sınırlarını aşan; ayrı proje olarak planlanır.' },
];

// -----------------------------------------------------------------------
// YARDIMCI FONKSİYONLAR
// -----------------------------------------------------------------------

/** ID'ye göre yetenek getir */
export function getCap(id: string): Capability | undefined {
  return CAPABILITIES.find(c => c.id === id);
}

/** Kategoriye göre yetenekler */
export function getCapsByCategory(cat: CapabilityCategory): Capability[] {
  return CAPABILITIES.filter(c => c.category === cat);
}

/** Status'a göre yetenekler */
export function getCapsByStatus(status: CapabilityStatus): Capability[] {
  return CAPABILITIES.filter(c => c.status === status);
}

// -----------------------------------------------------------------------
// TALEP / SİPARİŞ KANAL METİNLERİ
// -----------------------------------------------------------------------
export const CHANNEL_OPTIONS = [
  { id: 'form-email',   label: 'Talep formu + e-posta bildirimi' },
  { id: 'whatsapp',     label: 'WhatsApp\'a yönlendirme',
    note: 'Tıkla-yaz bağlantısı ve hazır mesaj' },
  { id: 'phone',        label: 'Telefon araması' },
  { id: 'panel',        label: 'Yönetim panelinde talep takibi' },
] as const;

export type ChannelId = (typeof CHANNEL_OPTIONS)[number]['id'];

// -----------------------------------------------------------------------
// ÖDEME YÖNTEMİ METİNLERİ
// -----------------------------------------------------------------------
export const PAYMENT_OPTIONS = [
  { id: 'none',      label: 'Ödeme almayacağım' },
  { id: 'doorstep',  label: 'Kapıda ödeme' },
  { id: 'transfer',  label: 'Havale / EFT bilgisi' },
  { id: 'instore',   label: 'Mağazada ödeme' },
  { id: 'deposit',   label: 'Kapora' },
  { id: 'online',    label: 'Online ödeme (tek sağlayıcı)',
    note: 'Sağlayıcı hesabı ve onay süreçleri sağlayıcıya ve işletmenin ticari yapısına bağlıdır. Online satış yapan işletmeler için mesafeli satış, iade ve KVKK metinleri işletmenin sorumluluğundadır.' },
] as const;

export type PaymentId = (typeof PAYMENT_OPTIONS)[number]['id'];

// -----------------------------------------------------------------------
// PAKETİN STANDART BAŞLANGIÇ YETENEKLERİ (sihirbaz öneri kuralları)
// -----------------------------------------------------------------------
export const PACKAGE_TRIGGERS = {
  vitrin:  ['mobile-responsive', 'ssl-hosting', 'google-map', 'seo-local', 'cms-text-photo', 'channel-form-email'],
  katalog: ['mobile-responsive', 'ssl-hosting', 'google-map', 'seo-local', 'cms-text-photo', 'cms-product', 'channel-form-email', 'order-flow'],
  isletme: ['mobile-responsive', 'ssl-hosting', 'google-map', 'seo-local', 'cms-text-photo', 'cms-booking', 'channel-form-email', 'booking-engine', 'channel-panel'],
  ozel:    ['custom-system'],
} as const;
