import type { GuzellikConfig } from './types';
import { deriveDiscountPercent } from '../../lib/demo/pricing';

export const guzellikConfig: GuzellikConfig = {
  id: 'guzellik-merkezi',
  businessName: 'İnci Güzellik & Bakım Salonu',
  demoTitle: 'İnci Güzellik & Bakım Salonu | Güzellik & Seans Randevu Demosu',
  demoDesc: 'Güzellik merkezleri için online seans rezervasyonu, uzman estetisyen seçimi ve salon yönetim paneli.',
  sectorName: 'Güzellik & Estetik',
  themeColor: 'rose',
  inThisDemo: 'randevu motoru • personel/uzman • panel',
  features: {
    standard: [
      'Tek seans ve çoklu paket rezervasyon akışı',
      'Uzman estetisyen ve kabin seçimi',
      'Anlık yönetim paneli seans takibi',
      'Mobil cihazlarda akıcı randevu formu'
    ],
    optional: [
      'Randevu güvencesi için kapora tahsilatı',
      'SMS / WhatsApp seans hatırlatma mesajları',
      'Paket seans kullanım ve bakiye takip sistemi',
      'Kişiselleştirilmiş cilt bakım takip formu'
    ]
  },
  defaultChannels: ['form-email'],
  defaultPayment: 'none',
  hasStickyBar: true,
  experts: [
    { id: 'melis', name: 'Melis V.', title: 'Cilt Bakımı', initials: 'MV', exp: 'Kabin 1 • Özel Bakım', status: 'available' },
    { id: 'eda',   name: 'Eda K.',    title: 'Bölgesel Seans', initials: 'EK', exp: 'Kabin 2 • Lazer Ünitesi', status: 'busy' },
    { id: 'derya', name: 'Derya A.', title: 'Vücut Masajı', initials: 'DA', exp: 'Kabin 3 • Spa & Masaj', status: 'available' },
  ],
  singleServices: [
    { id: 'cilt',    name: 'Derin Cilt Temizliği & Bakım',   duration: 60, price: 450, badge: 'Öne Çıkan', desc: 'Gözenek arındırma, nem takviyesi ve dinlendirici bakım maskesi.' },
    { id: 'lazer',   name: 'Soğutmalı Başlıklı Seans',       duration: 45, price: 350, badge: 'Konforlu',   desc: 'Gelişmiş soğutma teknolojisiyle konforlu bölgesel seans.' },
    { id: 'masaj',   name: 'Aromaterapi & Rahatlatıcı Masaj', duration: 50, price: 400, badge: 'Rahatlatıcı', desc: 'Bitkisel esansiyel yağlarla bütünsel vücut dinlendirme bakımı.' },
    { id: 'manikur', name: 'El & Tırnak Bakımı',              duration: 40, price: 220, badge: null,         desc: 'Tırnak bakımı, tırnak eti bakımı ve besleyici bakım kremi.' },
  ],
  packages: [
    { id: 'pkg-cilt',  name: '3 Seans Cilt Canlandırma Kürü', sessions: 3, price: 1147, discount: `%${deriveDiscountPercent(450, 3, 1147)} İndirimli`, desc: 'Yoğun nem takviyesi ve maske kombinasyonuyla taze cilt görünümü.' },
    { id: 'pkg-lazer', name: '6 Seans Bölgesel Bakım Paketi', sessions: 6, price: 1680, discount: `%${deriveDiscountPercent(350, 6, 1680)} İndirimli`, desc: 'Soğutmalı başlıklı teknoloji ile düzenli seans takvimi.' },
  ],
  extras: [
    { id: 'kolajen', name: 'Göz & Dudak Çevresi Bakımı', duration: 15, price: 120, desc: 'Yoğun nem ve dinlendirici bakım' },
    { id: 'aroma',   name: 'Esansiyel Yağ Terapi Kürü',  duration: 10, price: 90,  desc: 'Rahatlatıcı aromaterapi' },
  ],
  timeSlots: ['10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00']
};
