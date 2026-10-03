import type { EmlakConfig } from './types';

export const emlakConfig: EmlakConfig = {
  id: 'emlak',
  businessName: 'Çınar Gayrimenkul & Danışmanlık',
  demoTitle: 'Çınar Gayrimenkul & Danışmanlık | Emlak & Portföy Demosu — Senin Markan',
  demoDesc: 'Emlak ve gayrimenkul ofisleri için portföy vitrini, PMT konut kredisi simülasyonu, yer gösterme randevu akışı ve danışman yönetim paneli. Kurgusal işletme — veriler örnektir.',
  sectorName: 'Emlak & Gayrimenkul',
  themeColor: 'slate',
  inThisDemo: 'portföy filtresi • kredi hesaplayıcı • yer gösterme talebi',
  features: {
    standard: [
      'Portföy filtreleme ve detay kartları',
      'PMT matematiksel konut kredisi hesaplayıcı',
      'Yer gösterme randevu akışı ve danışman eşleşmesi',
      'Kanal seçenekleri (Form + WhatsApp yönlendirme)'
    ],
    optional: [
      'Danışman ve talep yönetim paneli',
      'Demo hiçbir kişisel veri toplamaz'
    ]
  },
  defaultChannels: ['form-email'],
  defaultPayment: 'none',
  hasStickyBar: false,
  properties: [
    {
      id: 'eml-101',
      title: 'Geniş Bahçeli Müstakil Dubleks',
      category: 'satilik',
      type: 'Konut / Dubleks',
      location: 'Sahil Mahallesi, Örnek İlçe',
      specs: { rooms: '4+1', area: '260 m²', bath: '3 Banyo', floor: 'Bahçe Katı' },
      price: 18500000,
      priceFormatted: '₺18.500.000',
      badge: 'Öne Çıkan',
      consultant: 'Mehmet Yılmaz',
      consultantInitial: 'MY',
      description: 'Özel peyzajlı 120 m² müstakil bahçe, geniş salon planı, ev otomasyonu ve 2 araçlık kapalı otopark.'
    },
    {
      id: 'eml-102',
      title: 'Modern Müstakil Havuzlu Villa',
      category: 'satilik',
      type: 'Lüks Müstakil Villa',
      location: 'Koru Mahallesi, Doğa Caddesi',
      specs: { rooms: '5+2', area: '420 m²', bath: '4 Banyo', floor: '3 Katlı Müstakil' },
      price: 26000000,
      priceFormatted: '₺26.000.000',
      badge: 'Yeni Portföy',
      consultant: 'Selin Demir',
      consultantInitial: 'SD',
      description: 'Koru sınırında 800 m² arsa payı, ısıtmalı açık havuz, kış bahçesi, sauna ve bağımsız müştemilat.'
    },
    {
      id: 'eml-103',
      title: 'Plaza Katı Prestijli Ofis Alanı',
      category: 'kiralik',
      type: 'Ticari / Ofis Alanı',
      location: 'Merkez İş Kuleleri, Bulvar Cad.',
      specs: { rooms: 'Açık Ofis', area: '185 m²', bath: '2 WC', floor: '14. Kat' },
      price: 95000,
      priceFormatted: '₺95.000 / ay',
      badge: 'Hemen Taşın',
      consultant: 'Mehmet Yılmaz',
      consultantInitial: 'MY',
      description: 'Ana bulvar üzerinde, metro bağlantılı prestijli plazada 3 bölümlü toplantı odası ve danışma alanı.'
    },
    {
      id: 'eml-104',
      title: 'Geniş Balkonlu Şehir Dairesi',
      category: 'kiralik',
      type: 'Rezidans Daire',
      location: 'Mavi Tepe Mahallesi, Çınar Sokak',
      specs: { rooms: '3+1', area: '135 m²', bath: '2 Banyo', floor: '5. Kat' },
      price: 65000,
      priceFormatted: '₺65.000 / ay',
      badge: 'Yüksek Talep',
      consultant: 'Selin Demir',
      consultantInitial: 'SD',
      description: 'Çınar Caddesi üzerinde, deniz esintili geniş balkon, ankastre ada mutfak ve 24 saat güvenlik.'
    }
  ],
  consultants: [
    { name: 'Mehmet Yılmaz', title: 'Kıdemli Gayrimenkul Danışmanı', initial: 'MY', status: 'available' },
    { name: 'Selin Demir', title: 'Portföy & Lüks Konut Yöneticisi', initial: 'SD', status: 'available' },
  ]
};
