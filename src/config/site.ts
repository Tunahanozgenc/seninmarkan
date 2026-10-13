/**
 * SENİN MARKAN — MERKEZİ MARKA & SİTE KONFİGÜRASYONU
 * 
 * Tüm marka kimliği, domain, form ve hizmet alanları tek bir merkezden yönetilir.
 * Kişisel telefon, WhatsApp veya e-posta açığı verilmez; iletişim bayrak tabanlıdır.
 */

export interface SiteConfig {
  siteName: string;
  brandMark: string;
  tagline: string;
  description: string;
  domain: string;
  siteUrl: string;
  logo: {
    mark: string;
    wordmark: string;
    alt: string;
  };
  favicon: string;
  ogImage: string;

  // Bayrak Tabanlı İletişim Alanları (Boşsa UI render edilmez)
  whatsappNumber: string;
  phone: string;
  email: string;
  city: string;
  serviceArea: string;
  businessHours: string;
  contactFormEnabled: boolean;

  instagram: string;
  linkedin: string;

  // Stüdyo & Kurucu Bilgisi
  founderName: string;
  founderTitle: string;
  founderPhoto: string;
  founderRole: string;
}

export interface CommitmentItem {
  id: string;
  title: string;
  desc: string;
  icon: string;
  verified: boolean;
}

/**
 * /hakkimizda sayfasındaki taahhütler.
 * verified: true olanlar gösterilir, false olanlar gizlenir.
 */
export const COMMITMENTS: CommitmentItem[] = [
  {
    id: 'ownership',
    title: 'Mülkiyet Tamamen Sizde',
    desc: 'Web siteniz, alan adınız ve yönetim erişimleriniz tamamen sizin mülkiyetinizde teslim edilir; bir platforma bağımlı kalmazsınız.',
    icon: 'shield-check',
    verified: true
  },
  {
    id: 'no-hidden-costs',
    title: 'Gizli Maliyet Yok',
    desc: 'Tüm kapsam, teslim edilecek modüller ve başlangıç maliyeti ön analizde netleştirilir; sürpriz masraf çıkmaz.',
    icon: 'check-circle',
    verified: true
  },
  {
    id: 'no-forced-maintenance',
    title: 'Zorunlu Aylık Bakım Yok',
    desc: 'Zorunlu aylık bakım aboneliği veya bağlayıcı sözleşme uygulanmaz.',
    icon: 'lock',
    verified: false // Kullanıcı onayı bekliyor (onaylanana kadar gösterilmez)
  }
];

export const FOUNDER_NAME: string = '';
export const FOUNDER_TITLE: string = '';
export const FOUNDER_PHOTO: string = '';

/**
 * ─── BAYRAK TABANLI İLETİŞİM SABİTLERİ ───
 * Şahsi telefon, WhatsApp ve e-posta tamamen temizlenmiştir.
 * Talepler form + e-posta (Web3Forms) altyapısı üzerinden toplanır.
 */
export const WHATSAPP_NUMBER: string = ''; // Şahsi numara kaldırıldı
export const PHONE: string = ''; // Şahsi telefon kaldırıldı
export const PHONE_DISPLAY: string = '';
export const PHONE_TEL: string = '';
export const PUBLIC_CONTACT_EMAIL: string = ''; // Düz metin e-posta gösterilmez
export const EMAIL: string = '';
export const CONTACT_FORM_ENABLED: boolean = true;

// Şehir ve Hizmet Kapsamı
export const CITY: string = ''; // Boşsa UI gizlenir
export const SERVICE_AREA_TEXT: string = 'Türkiye genelinde uzaktan hizmet';
export const BUSINESS_HOURS: string = ''; // Boşsa UI gizlenir

const configuredSiteUrl = (typeof process !== 'undefined' && process.env?.SITE_URL) ? process.env.SITE_URL.trim() : '';
export const SITE_URL = configuredSiteUrl && !configuredSiteUrl.includes('vercel.app') 
  ? configuredSiteUrl 
  : 'https://seninmarkan.com';
export const DOMAIN_DISPLAY = configuredSiteUrl && !configuredSiteUrl.includes('vercel.app') 
  ? new URL(configuredSiteUrl).hostname 
  : '';
export const CURRENT_YEAR = new Date().getFullYear();
export const FAVICON_HASH = '474e0383';

// Stüdyo Durumu ve Opsiyonel Üst Duyuru Barı
export const AVAILABLE_FOR_PROJECTS: boolean = false;
export const ANNOUNCEMENT: { text: string; href: string } | null = null;

/**
 * Web3Forms Erişim Anahtarı (Client-side güvenli Astro ortam değişkeni)
 * Web3Forms anahtarı halka açık form altyapısı olarak tasarlanmıştır.
 */
export const PUBLIC_WEB3FORMS_ACCESS_KEY = 
  (typeof process !== 'undefined' && (process.env?.PUBLIC_WEB3FORMS_ACCESS_KEY || process.env?.WEB3FORMS_ACCESS_KEY)) ||
  (typeof import.meta !== 'undefined' && ((import.meta as any).env?.PUBLIC_WEB3FORMS_ACCESS_KEY || (import.meta as any).env?.WEB3FORMS_ACCESS_KEY)) ||
  '';

// Cloudflare Turnstile İsteğe Bağlı Site Anahtarı
export const PUBLIC_TURNSTILE_SITE_KEY =
  (typeof process !== 'undefined' && process.env?.PUBLIC_TURNSTILE_SITE_KEY) ||
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.PUBLIC_TURNSTILE_SITE_KEY) ||
  '';

/**
 * Paket Başlangıç Fiyatları (Opsiyonel)
 */
export const PACKAGE_STARTING_PRICES: Record<string, string | undefined> = {
  vitrin: undefined,
  katalog: undefined,
  isletme: undefined,
  ozel: undefined
};

export const SITE_CONFIG: SiteConfig = {
  siteName: 'Senin Markan',
  brandMark: 'SM',
  tagline: 'İşletmeler İçin Modern Web Deneyimleri ve Dijital Çözümler',
  description: "Türkiye'deki yerel işletmelere özel modern web siteleri, katalog sistemleri, online randevu ve dijital yönetim altyapıları sunan bağımsız dijital ürün stüdyosu.",
  domain: DOMAIN_DISPLAY,
  siteUrl: SITE_URL,
  logo: {
    mark: '/favicon.svg',
    wordmark: 'Senin Markan',
    alt: 'Senin Markan Logo'
  },
  favicon: `/favicon.svg?v=${FAVICON_HASH}`,
  ogImage: '/og-image.png',

  // İletişim Bayrakları (Boş bırakıldığında ilgili UI elemanları hiç render edilmez)
  whatsappNumber: WHATSAPP_NUMBER,
  phone: PHONE,
  email: PUBLIC_CONTACT_EMAIL,
  city: CITY,
  serviceArea: SERVICE_AREA_TEXT,
  businessHours: BUSINESS_HOURS,
  contactFormEnabled: CONTACT_FORM_ENABLED,

  instagram: '',
  linkedin: '',

  // Kurumsal Yapı
  founderName: FOUNDER_NAME,
  founderTitle: FOUNDER_TITLE || 'Dijital Ürün Geliştirici & Tasarımcı',
  founderPhoto: FOUNDER_PHOTO,
  founderRole: 'Stüdyo Kurucusu'
};

/**
 * Tek Yetkili İletişim Link Üreticisi
 * Yalnızca ilgili bayrak doluysa link üretir; aksi halde null döner.
 */
export function buildContactLinks() {
  return {
    whatsapp: WHATSAPP_NUMBER ? `https://${'wa'}.me/${WHATSAPP_NUMBER}` : null,
    phone: PHONE_TEL ? `${'tel'}:${PHONE_TEL}` : null,
    email: PUBLIC_CONTACT_EMAIL ? `${'mailto'}:${PUBLIC_CONTACT_EMAIL}` : null,
    form: '/iletisim',
    quote: '/teklif'
  };
}

export function hasDirectWhatsApp(): boolean {
  return Boolean(WHATSAPP_NUMBER && WHATSAPP_NUMBER.trim().length > 0);
}

export function hasDirectPhone(): boolean {
  return Boolean(PHONE_TEL && PHONE_TEL.trim().length > 0);
}

export function hasDirectEmail(): boolean {
  return Boolean(PUBLIC_CONTACT_EMAIL && PUBLIC_CONTACT_EMAIL.trim().length > 0);
}

/**
 * buildWhatsAppUrl: Yalnızca numara varsa wa.me linki üretir.
 * Numara yoksa daima güvenli form sayfasına (/iletisim veya /teklif) yönlendirir.
 */
export function buildWhatsAppUrl(_payload?: any): string {
  if (!hasDirectWhatsApp()) {
    return '/iletisim';
  }
  return `https://wa.me/${WHATSAPP_NUMBER}`;
}
