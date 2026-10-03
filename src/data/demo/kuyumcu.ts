import type { KuyumcuConfig } from './types';

export const kuyumcuConfig: KuyumcuConfig = {
  id: 'kuyumcu',
  businessName: 'Karat Kuyumculuk & Atölye',
  demoTitle: 'Karat Kuyumculuk & Atölye | Kuyumcu & Mücevherat Demosu — Senin Markan',
  demoDesc: 'Kuyumcu ve mücevher mağazaları için dijital vitrin, altın gramaj hesaplayıcı, özel sipariş teklif motoru ve atölye yönetim paneli. Kurgusal işletme — veriler örnektir.',
  sectorName: 'Kuyumcu & Mücevher',
  themeColor: 'amber',
  inThisDemo: 'gramaj hesaplayıcı • teklif akışı • atölye paneli',
  features: {
    standard: [
      'Özel mücevher koleksiyon vitrini',
      'Sabit gösterge kurları',
      'Matematiksel gramaj & işçilik hesaplayıcı',
      'Özel sipariş fiyat teklifi akışı'
    ],
    optional: [
      'Atölye sipariş yönetim paneli',
      'Demo hiçbir kişisel veri toplamaz'
    ]
  },
  defaultChannels: ['form-email'],
  defaultPayment: 'none',
  hasStickyBar: false,
  sampleRates: [
    { name: 'Gram Altın (24 Ayar)', price: '₺ 2.950', note: 'Has Altın', unit: 'gr' },
    { name: '22 Ayar Bilezik',       price: '₺ 2.720', note: 'İşçiliksiz', unit: 'gr' },
    { name: '18 Ayar Takı Altını',   price: '₺ 2.210', note: 'Atölye Baz', unit: 'gr' },
    { name: '14 Ayar İmalat',        price: '₺ 1.720', note: 'Montür Baz', unit: 'gr' },
  ],
  jewelryItems: [
    {
      id: 'kym-101',
      title: 'Baget Pırlanta Tektaş Yüzük',
      category: 'Pırlanta Yüzük',
      spec: '0.42 Karat • F Renk • VS1 Berraklık',
      badge: 'Özel Tasarım',
      price: 34500,
      priceFormatted: '₺ 34.500',
      code: 'KRT-101',
      metal: '18 Ayar Beyaz Altın',
      weight: '3.40 gr',
      description: 'Baget kesim merkez pırlanta ve mikro pavé yan taşlarla atölyemizde elde monte edilmiştir.'
    },
    {
      id: 'kym-102',
      title: '22 Ayar Örgü Hasır Kelepçe',
      category: 'Altın Kelepçe',
      spec: '28.5 Gram • 22 Ayar Sarı Altın',
      badge: 'Geleneksel El İşi',
      price: 82500,
      priceFormatted: '₺ 82.500',
      code: 'KRT-202',
      metal: '22 Ayar Sarı Altın',
      weight: '28.50 gr',
      description: 'Geleneksel el örmesi hasır doku, çift kademeli kilit yapısı ve usta işçiliği.'
    },
    {
      id: 'kym-103',
      title: 'Safir Taşlı Vintage Kolye Ucu',
      category: 'Değerli Taş',
      spec: '1.20 Karat Doğal Safir • 0.15 Karat Pırlanta',
      badge: 'Tek Parça Koleksiyon',
      price: 19800,
      priceFormatted: '₺ 19.800',
      code: 'KRT-303',
      metal: '14 Ayar Beyaz Altın',
      weight: '4.10 gr',
      description: 'Oval kesim derin mavi safir etrafında floral dizilimli pırlanta hale motifi.'
    },
    {
      id: 'kym-104',
      title: 'Modern Geometrik Rose Küpe',
      category: 'Modern Küpe',
      spec: '14 Ayar Rose Gold • Zirkon & Mineli',
      badge: 'Yeni Sezon',
      price: 9400,
      priceFormatted: '₺ 9.400',
      code: 'KRT-404',
      metal: '14 Ayar Rose Altın',
      weight: '2.80 gr',
      description: 'Günlük kullanıma uygun hafif ergonomik kilit yapısı ve zarif geometrik form.'
    }
  ]
};
