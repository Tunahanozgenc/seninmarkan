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
  whatsappNumber: string; // Örn: '905XXXXXXXXX'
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

export const SITE_CONFIG: SiteConfig = {
  siteName: 'Senin Markan',
  brandMark: 'SM',
  tagline: 'İşletmeler İçin Modern Web Deneyimleri ve Dijital Çözümler',
  description: "Türkiye'deki yerel işletmelere özel modern web siteleri, katalog sistemleri, online randevu ve dijital yönetim altyapıları sunan bağımsız dijital ürün stüdyosu.",
  domain: 'seninmarkan.tr',
  siteUrl: 'https://seninmarkan.tr',
  logo: {
    mark: '/favicon.svg',
    wordmark: 'Senin Markan',
    alt: 'Senin Markan Logo'
  },
  favicon: '/favicon.svg',
  ogImage: '/og-image.svg',
  
  // İletişim - Canlıya alırken doldurulacak alanlar (Uydurma veri yok)
  whatsappNumber: '', // Canlı telefon numarası girilmediğinde teklif hesaplama veya iletişim formuna yönlendirilir
  email: '',
  location: '', // Canlı işletme lokasyonu belirlendiğinde girilir
  instagram: '',
  linkedin: '',

  // Kurucu & Stüdyo Yapısı
  founderName: '', // Gerçek isim verilmediği sürece 'Stüdyo Kurucusu' olarak anılır
  founderTitle: 'Dijital Ürün Geliştirici & Tasarımcı',
  founderRole: 'Stüdyo Kurucusu',

  // Operasyon Durumu
  supportHours: 'Pazartesi - Cumartesi: 09:00 - 19:00',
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
export function buildWhatsAppUrl(payload: string | WhatsAppMessagePayload): string {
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
  
  if (SITE_CONFIG.whatsappNumber) {
    return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encoded}`;
  }
  
  // Numarasız hazır metin parametresi (Kullanıcı WhatsApp açtığında alıcıyı seçip mesajı gönderebilir)
  return `https://wa.me/?text=${encoded}`;
}

/**
 * Gerçek WhatsApp numarasının tanımlı olup olmadığını döndürür
 */
export function hasDirectWhatsApp(): boolean {
  return Boolean(SITE_CONFIG.whatsappNumber && SITE_CONFIG.whatsappNumber.trim().length > 0);
}
