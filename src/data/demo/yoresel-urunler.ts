import type { YoreselConfig } from './types';

export const yoreselConfig: YoreselConfig = {
  id: 'yoresel-urunler',
  businessName: 'Yöre Sofrası Doğal Ürünler',
  demoTitle: 'Yöre Sofrası Doğal Ürünler | Yöresel & Doğal Gıda Demosu — Senin Markan',
  demoDesc: 'Yöresel ürünler ve şarküteri üreticileri için gramaj seçimi, düzenli sipariş ve sepet akışı demo örneği. Kurgusal işletme — veriler örnektir.',
  sectorName: 'Yöresel Ürünler & Gıda',
  themeColor: 'emerald',
  inThisDemo: 'gramaj/koli seçimi • düzenli gönderim • sipariş paneli',
  features: {
    standard: [
      'Gramaj ve ebat seçici',
      'Tek seferlik vs düzenli gönderim (%10 indirim)',
      'Sepet ve sipariş motoru',
      'Kanal ve ödeme seçenekleri'
    ],
    optional: [
      'Sipariş ve sevk paneli',
      'Demo hiçbir kişisel veri toplamaz'
    ]
  },
  defaultChannels: ['form-email'],
  defaultPayment: 'none',
  hasStickyBar: false,
  products: [
    {
      id: 'yor-101',
      name: 'Eski Kaşar (Dinlenmiş)',
      desc: 'Geleneksel şirden mayası ile yüksek rakımlı yayla sütünden dinlendirilmiş olgun kaşar.',
      badge: 'Çok Satan',
      code: 'YOR-101',
      prices: {
        '500g': 240,
        '1000g': 440,
        '4000g': 1650
      },
      weightOpts: [
        { label: '500 gr', key: '500g', priceFormatted: '₺ 240' },
        { label: '1000 gr', key: '1000g', priceFormatted: '₺ 440' },
        { label: '4 kg Koli', key: '4000g', priceFormatted: '₺ 1.650' }
      ]
    },
    {
      id: 'yor-102',
      name: 'Yayla Karakovan Süzme Balı',
      desc: 'Doğu Anadolu yüksek yaylalarının zengin kır çiçekleri florasından süzme çiçek balı.',
      badge: 'Kır Çiçeği',
      code: 'YOR-102',
      prices: {
        '500g': 310,
        '1000g': 580,
        '4000g': 2180
      },
      weightOpts: [
        { label: '500 gr', key: '500g', priceFormatted: '₺ 310' },
        { label: '1000 gr', key: '1000g', priceFormatted: '₺ 580' },
        { label: '4 kg Koli', key: '4000g', priceFormatted: '₺ 2.180' }
      ]
    },
    {
      id: 'yor-103',
      name: 'Yayla Tereyağı',
      desc: 'Tuzsuz, yayıkta sütten hazırlanan geleneksel yayla tereyağı.',
      badge: 'Taze Yayık',
      code: 'YOR-103',
      prices: {
        '500g': 220,
        '1000g': 410,
        '4000g': 1540
      },
      weightOpts: [
        { label: '500 gr', key: '500g', priceFormatted: '₺ 220' },
        { label: '1000 gr', key: '1000g', priceFormatted: '₺ 410' },
        { label: '4 kg Koli', key: '4000g', priceFormatted: '₺ 1.540' }
      ]
    },
    {
      id: 'yor-104',
      name: 'Deri Tulum Peyniri',
      desc: 'Yayla koyun ve keçi sütünden, geleneksel deride olgunlaştırılmış tulum peyniri.',
      badge: 'Usta İşi',
      code: 'YOR-104',
      prices: {
        '500g': 270,
        '1000g': 490,
        '4000g': 1840
      },
      weightOpts: [
        { label: '500 gr', key: '500g', priceFormatted: '₺ 270' },
        { label: '1000 gr', key: '1000g', priceFormatted: '₺ 490' },
        { label: '4 kg Koli', key: '4000g', priceFormatted: '₺ 1.840' }
      ]
    }
  ]
};
