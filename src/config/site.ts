/**
 * SENİN MARKAN — MERKEZİ MARKA & SİTE KONFİGÜRASYONU
 * 
 * Tüm marka kimliği, domain, iletişim ve WhatsApp entegrasyonu
 * tek bir merkezden yönetilir. Canlıya geçişte sadece bu dosyadaki
 * ilgili değişkenler güncellenir.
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

  // Canlı İletişim Bilgileri (Uydurma veri girilmez; boşsa UI dürüstçe alternatif sunar)
  whatsappNumber: string; // Örn: '905301234567'
  email: string; // Örn: 'merhaba@seninmarkan.tr' veya ''
  location: string; // Örn: 'İstanbul, Türkiye' veya ''
  instagram: string; // Örn: 'https://instagram.com/seninmarkan' veya ''
  linkedin: string; // Örn: 'https://linkedin.com/company/seninmarkan' veya ''

  // Stüdyo & Kurucu Bilgisi (Gerçek isim yoksa stüdyo unvanı kullanılır)
  founderName: string; // Gerçek isim verilmemişse '' bırakılır
  founderTitle: string;
  founderRole: string;

  // Destek Bilgileri
  supportHours: string;
  statusBadge: string;
}

/**
 * ─── TEK KAYNAK SABİTLER ───
 * Aşağıdaki değerleri canlıya almadan önce doldurun.
 * Tüm bileşenler bu sabitleri kullanır.
 */
export const WHATSAPP_NUMBER = '905538119961'; // TODO: Gerçek numara girin (ör: 905301234567)
export const EMAIL = 'ozgenctunahan@gmail.com'; // TODO: Gerçek e-posta girin
export const PHONE_DISPLAY = '0553 811 99 61'; // TODO: Görüntülenen telefon formatı
export const PHONE_TEL = '+905538119961'; // TODO: tel: linki için
export const SITE_URL = 'https://seninmarkan.vercel.app';
export const DOMAIN_DISPLAY = 'seninmarkan.vercel.app';

// Stüdyo Durumu ve Opsiyonel Üst Duyuru Barı
export const AVAILABLE_FOR_PROJECTS: boolean = true;
export const ANNOUNCEMENT: { text: string; href: string } | null = null;
export const WHATSAPP_URL: string = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Merhaba, web projesi hakkında bilgi almak istiyorum.')}`;

// Web3Forms — ücretsiz iletişim formu servisi (https://web3forms.com)
// Ortam değişkeni yoksa form güvenli bir şekilde WhatsApp/mailto fallback'ine geçer.
export const WEB3FORMS_KEY = (typeof process !== 'undefined' && process.env?.WEB3FORMS_ACCESS_KEY) ||
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.WEB3FORMS_ACCESS_KEY) || '';

/**
 * Paket Başlangıç Fiyatları (Opsiyonel)
 * Fiyat netleştiğinde buraya yazılabilir (ör: '₺14.500').
 * Boş / undefined bırakıldığında buton ve kartlarda "Başlangıç Fiyatı İçin Görüşelim" gösterilir.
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
  favicon: '/favicon.svg',
  ogImage: '/og-image.png',

  // İletişim — Tek kaynak sabitleri kullan
  whatsappNumber: WHATSAPP_NUMBER,
  email: EMAIL,
  location: 'İstanbul, Türkiye',
  instagram: '',
  linkedin: '',

  // Kurucu & Stüdyo Yapısı
  founderName: '',
  founderTitle: 'Dijital Ürün Geliştirici & Tasarımcı',
  founderRole: 'Stüdyo Kurucusu',

  // Operasyon Durumu
  supportHours: 'Pazartesi – Cumartesi: 09:00 – 19:00',
  statusBadge: 'Yeni Proje Görüşmelerine Açık'
};

/**
 * WhatsApp Mesaj Seçenekleri
 */
export interface WhatsAppMessagePayload {
  context?: string; // Örn: 'Teklif Talebi', 'Kuyumcu Vitrini', 'Randevu'
  businessType?: string; // Örn: 'Kuyumcu', 'Restoran', 'Berber'
  modules?: string[]; // Örn: ['Kurumsal Web', 'Ürün Kataloğu']
  details?: Record<string, string>; // Örn: { 'İsim': 'Ahmet', 'Saat': '14:00' }
  customMessage?: string;
}

/**
 * WhatsApp URL Üreticisi
 * 
 * Güvenlik & Dönüşüm İlkeleri:
 * 1. URL injection veya XSS riski oluşturmamak için encodeURIComponent kullanılır.
 * 2. Gerçek numara yoksa (whatsappNumber === '') doğrudan numarasız güvenli protokole
 *    (https://wa.me/?text=...) veya sayfa içi `#teklif-hesapla` / `/iletisim` rotasına yönlendirir.
 */
export function isPlaceholderWhatsApp(num: string = WHATSAPP_NUMBER): boolean {
  if (!num) return true;
  const cleaned = num.replace(/\D/g, '');
  return cleaned.length < 10;
}

export function buildWhatsAppUrl(payload: string | WhatsAppMessagePayload): string {
  const number = SITE_CONFIG.whatsappNumber || WHATSAPP_NUMBER;

  // Güvenli fallback: Geçerli numara yoksa form sayfasına yönlendirir
  if (isPlaceholderWhatsApp(number)) {
    return '/iletisim';
  }

  let message = '';

  if (typeof payload === 'string') {
    message = payload.trim();
  } else {
    if (payload.customMessage) {
      message = payload.customMessage.trim();
    } else {
      const parts: string[] = [];
      parts.push(`Merhaba, Senin Markan üzerinden bir dijital proje hakkında görüşmek istiyorum.`);

      if (payload.context) {
        parts.push(`\nKonu: ${payload.context}`);
      }

      if (payload.businessType) {
        parts.push(`İşletme Türü: ${payload.businessType}`);
      }

      if (payload.modules && payload.modules.length > 0) {
        parts.push(`\nTalep Edilen Kapsam:\n${payload.modules.map(m => `* ${m}`).join('\n')}`);
      }

      if (payload.details && Object.keys(payload.details).length > 0) {
        parts.push(`\nDetaylar:\n${Object.entries(payload.details).map(([k, v]) => `* ${k}: ${v}`).join('\n')}`);
      }

      parts.push(`\nBu kapsam hakkında detaylı bilgi ve teklif almak istiyorum.`);
      message = parts.join('\n');
    }
  }

  const encoded = encodeURIComponent(message);
  return `https://wa.me/${number}?text=${encoded}`;
}

/**
 * Gerçek WhatsApp numarasının tanımlı olup olmadığını döndürür
 */
export function hasDirectWhatsApp(): boolean {
  const number = SITE_CONFIG.whatsappNumber || WHATSAPP_NUMBER;
  return Boolean(number && !isPlaceholderWhatsApp(number));
}
