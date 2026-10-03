import type { RestoranConfig } from './types';

export const restoranConfig: RestoranConfig = {
  id: 'restoran',
  businessName: 'Kıyı Bistro & Mutfak',
  demoTitle: 'Kıyı Bistro & Mutfak | Restoran & Masa Rezervasyonu Demosu',
  demoDesc: 'Restoran ve kafeler için interaktif salon planı, masa seçimi ve mutfak yönetim paneli.',
  sectorName: 'Restoran & Gastronomi',
  themeColor: 'emerald',
  inThisDemo: 'salon planı • masa seçimi • rezervasyon paneli',
  features: {
    standard: [
      'İnteraktif SVG salon ve masa krokisi',
      'Masa kapasitesi ve anlık doluluk seçimi',
      'Rezervasyon kodu (RZV) üretimi',
      'İşletme paneli anlık senkronu'
    ],
    optional: [
      'Rezervasyon güvencesi için kuver kaporası',
      'Masaya oturmadan önce meze/içecek ön siparişi',
      'WhatsApp rezervasyon yönlendirmesi',
      'Özel gün (doğum günü, yıl dönümü) kutlama notları'
    ]
  },
  defaultChannels: ['form-email'],
  defaultPayment: 'none',
  hasStickyBar: true,
  tables: [
    { id: 'B1', area: 'bahce', areaName: 'Bahçe', name: 'Bahçe Masa 1', cap: 2, status: 'available', x: 45,  y: 45 },
    { id: 'B2', area: 'bahce', areaName: 'Bahçe', name: 'Bahçe Masa 2', cap: 4, status: 'busy',      x: 135, y: 45 },
    { id: 'B3', area: 'bahce', areaName: 'Bahçe', name: 'Bahçe Masa 3', cap: 6, status: 'available', x: 225, y: 45 },
    { id: 'T1', area: 'teras', areaName: 'Teras', name: 'Teras Masa 1', cap: 2, status: 'busy',      x: 45,  y: 130 },
    { id: 'T2', area: 'teras', areaName: 'Teras', name: 'Teras Masa 2', cap: 4, status: 'available', x: 135, y: 130 },
    { id: 'T3', area: 'teras', areaName: 'Teras', name: 'Teras Masa 3', cap: 4, status: 'available', x: 225, y: 130 },
    { id: 'S1', area: 'salon', areaName: 'İç Salon', name: 'İç Salon 1', cap: 4, status: 'available', x: 45,  y: 215 },
    { id: 'S2', area: 'salon', areaName: 'İç Salon', name: 'İç Salon 2', cap: 6, status: 'available', x: 135, y: 215 },
    { id: 'S3', area: 'salon', areaName: 'İç Salon', name: 'İç Salon 3', cap: 8, status: 'busy',      x: 225, y: 215 },
  ],
  signatureMenu: [
    { id: 'm-1', name: 'Odun Ateşinde Levrek Buğulama', desc: 'Taze kaya levreği, Ege otları, arpacık soğan ve sızma zeytinyağı ile.', price: 520, badge: 'Şefin İmzası' },
    { id: 'm-2', name: 'Ev Yapımı Deniz Mahsüllü Pappardelle', desc: 'Günlük el açması taze hamur, karides, kalamar ve taze fesleğen sosu.', price: 390, badge: 'Taze Makarna' },
    { id: 'm-3', name: 'Ege Otlu & Tulum Peynirli Çıtır Börek', desc: 'Isırgan otu, arapsaçı, İzmir tulum peyniri ve süzme yoğurt dip sos.', price: 240, badge: 'Başlangıç' },
    { id: 'm-4', name: 'Fırınlanmış İncirli Mascarpone Tatlısı', desc: 'Karamelize taze Aydın inciri, vanilyalı mascarpone kreması ve kavrulmuş ceviz.', price: 180, badge: 'Tatlı' },
  ],
  preOrderItems: [
    { id: 'po-meze', name: 'Şefin 4\'lü Tadım Meze Tabağı', desc: 'Köz patlıcan, fava, enginar ezmesi, cevizli muhammara', price: 220 },
    { id: 'po-sarap', name: 'Kıyı Özel Şişe Şarap Eşleşmesi', desc: 'Rezerv yerli bağ seçkisi kırmızı veya beyaz', price: 650 },
  ],
  timeSlots: ['18:00', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00']
};
