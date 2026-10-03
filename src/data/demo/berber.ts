import type { BerberConfig } from './types';

export const berberConfig: BerberConfig = {
  id: 'berber',
  businessName: 'Zirve Erkek Kuaförü',
  demoTitle: 'Zirve Erkek Kuaförü | Erkek Kuaförü Randevu Demosu',
  demoDesc: 'Erkek kuaförü ve berber salonları için online randevu akışı, personel seçimi ve salon yönetim paneli.',
  sectorName: 'Berber & Kuaför',
  themeColor: 'amber',
  inThisDemo: 'randevu motoru • personel/uzman • panel',
  features: {
    standard: [
      'Hizmet & Usta seçimi adımları',
      'Gün ve saat tercih motoru',
      'İşletme paneli anlık senkronu',
      'Mobil uyumlu randevu adımları'
    ],
    optional: [
      'WhatsApp yönlendirmesi (hazır mesaj)',
      'Randevu güvencesi için kapora seçeneği',
      'Gelişmiş salon yönetim paneli'
    ]
  },
  defaultChannels: ['form-email'],
  defaultPayment: 'none',
  hasStickyBar: true,
  staff: [
    { id: 'ali',   name: 'Ali Usta',    title: 'Kıdemli Stilist',        initials: 'AU', spec: 'Klasik Kesim & Şekillendirme', status: 'available' },
    { id: 'kemal', name: 'Kemal Bey',   title: 'Sakal & Ustura Uzmanı',  initials: 'KB', spec: 'Sakal Tasarımı & Kontur',      status: 'busy' },
    { id: 'mert',  name: 'Mert Demir',  title: 'Saç Tasarımcısı & Renk', initials: 'MD', spec: 'Modern Tasarım & Bakım',      status: 'available' },
  ],
  services: [
    { id: 'haircut',  name: 'Klasik Saç Kesimi',         duration: 35, price: 280, badge: 'Popüler', desc: 'Kişiye özel saç analizi, yıkama, fön ve stil şekillendirme.' },
    { id: 'beard',    name: 'Sakal Tasarımı & Bakım',     duration: 25, price: 200, badge: null,      desc: 'Sıcak havlu kompresi, ustura ile kontur düzeltme ve sakal yağı.' },
    { id: 'combo',    name: 'Komple Bakım (Saç + Sakal)', duration: 55, price: 430, badge: 'Tavsiye', desc: 'Saç kesimi, ustura sakal tıraşı, canlandırıcı tonik ve kafa masajı.' },
    { id: 'detox',    name: 'Saç & Kafa Derisi Detoks',   duration: 30, price: 240, badge: null,      desc: 'Peeling etkili kafa derisi bakımı, arındırıcı şampuan ve buhar terapisi.' },
  ],
  extraServices: [
    { id: 'cilt',     name: 'Arındırıcı Kil Maskesi', duration: 10, price: 80, desc: 'Gözenek sıkılaştırıcı doğal kil' },
    { id: 'masaj',    name: 'Canlandırıcı Kafa Masajı', duration: 10, price: 60, desc: 'Esansiyel yağlarla rahatlatıcı masaj' },
    { id: 'tonik',    name: 'Biberiye Saç Toniği',    duration: 5,  price: 40, desc: 'Kök güçlendirici ferahlatıcı losyon' },
  ],
  timeSlots: ['10:00', '11:00', '12:00', '13:30', '14:30', '15:30', '16:30', '17:30', '18:30', '19:30']
};
