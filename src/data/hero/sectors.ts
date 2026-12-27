/**
 * SENİN MARKAN — HERO v2 SEKTÖR VERİ MODELİ (sectors.ts)
 *
 * 6 yerel sektör için tip güvenli vitrin verileri, renk kodları,
 * rota bağlantıları ve görsel meta bilgileri.
 */

export interface SectorImage {
  avif: string;
  webp: string;
  width: number;
  height: number;
  alt: string;
}

export interface SectorItem {
  id: string;
  name: string;        // Kısa etiket (≤12 karakter, mobilde kırılmaz)
  fullName: string;    // Erişilebilirlik ve aria-label için tam başlık
  color: string;       // Sektör marka rengi (HEX)
  glow: string;        // Çerçeve arkası yumuşak radyal ışık rengi
  demoRoute: string;   // Çerçeve ve CTA tıklandığında gidilecek demo URL
  features: string;    // Sektör arayüzü alt bilgilendirmesi
  desktopImage: SectorImage;
  mobileImage: SectorImage;
  svgIconPath: string; // 24x24 viewBox standart SVG path
}

export const HERO_SECTORS: SectorItem[] = [
  {
    id: 'berber',
    name: 'Berber',
    fullName: 'Berber ve Kuaför Salonu',
    color: '#E58A4E',
    glow: 'rgba(229, 138, 78, 0.45)',
    demoRoute: '/demolar/berber',
    features: 'Randevu Takvimi • Hizmet Seçimi',
    desktopImage: {
      avif: '/demos/berber-desktop.avif?v=atelier3',
      webp: '/demos/berber-desktop.webp?v=atelier3',
      width: 1280,
      height: 800,
      alt: 'Berber ve Kuaför Salonu Randevu Sistemi Arayüz Önizlemesi'
    },
    mobileImage: {
      avif: '/demos/berber-mobile.avif?v=atelier3',
      webp: '/demos/berber-mobile.webp?v=atelier3',
      width: 780,
      height: 1040,
      alt: 'Berber ve Kuaför Salonu Mobil Randevu Arayüzü'
    },
    // Scissors / Barber icon
    svgIconPath: 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 0 8 8m-8-8 12 12m0-12L10 13m4-4a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'
  },
  {
    id: 'guzellik-merkezi',
    name: 'Güzellik',
    fullName: 'Güzellik ve Estetik Merkezi',
    color: '#F472B6',
    glow: 'rgba(244, 114, 182, 0.42)',
    demoRoute: '/demolar/guzellik-merkezi',
    features: 'Bakım Paketleri • Uzman Randevusu',
    desktopImage: {
      avif: '/demos/guzellik-merkezi-desktop.avif?v=atelier3',
      webp: '/demos/guzellik-merkezi-desktop.webp?v=atelier3',
      width: 1280,
      height: 800,
      alt: 'Güzellik ve Estetik Merkezi Hizmet Kataloğu Arayüz Önizlemesi'
    },
    mobileImage: {
      avif: '/demos/guzellik-merkezi-mobile.avif?v=atelier3',
      webp: '/demos/guzellik-merkezi-mobile.webp?v=atelier3',
      width: 780,
      height: 1040,
      alt: 'Güzellik ve Estetik Merkezi Mobil Hizmet Arayüzü'
    },
    // Sparkles / Beauty Lotus icon
    svgIconPath: 'm12 2 2.4 5.6L20 10l-5.6 2.4L12 18l-2.4-5.6L4 10l5.6-2.4L12 2Zm7 14 1.2 2.8L23 20l-2.8 1.2L19 24l-1.2-2.8L15 20l2.8-1.2L19 16Z'
  },
  {
    id: 'restoran',
    name: 'Restoran',
    fullName: 'Restoran ve Kafe',
    color: '#9DBF4A',
    glow: 'rgba(157, 191, 74, 0.45)',
    demoRoute: '/demolar/restoran',
    features: 'Masa Rezervasyonu • Menü İnceleme',
    desktopImage: {
      avif: '/demos/restoran-desktop.avif?v=atelier3',
      webp: '/demos/restoran-desktop.webp?v=atelier3',
      width: 1280,
      height: 800,
      alt: 'Restoran ve Kafe Masa Rezervasyonu Arayüz Önizlemesi'
    },
    mobileImage: {
      avif: '/demos/restoran-mobile.avif?v=atelier3',
      webp: '/demos/restoran-mobile.webp?v=atelier3',
      width: 780,
      height: 1040,
      alt: 'Restoran ve Kafe Mobil Rezervasyon Arayüzü'
    },
    // Utensils / Dining icon
    svgIconPath: 'M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7'
  },
  {
    id: 'kuyumcu',
    name: 'Kuyumcu',
    fullName: 'Kuyumcu ve Mücevher',
    color: '#E9B949',
    glow: 'rgba(233, 185, 73, 0.45)',
    demoRoute: '/demolar/kuyumcu',
    features: 'Katalog Vitrini • Özel Koleksiyon',
    desktopImage: {
      avif: '/demos/kuyumcu-desktop.avif?v=atelier3',
      webp: '/demos/kuyumcu-desktop.webp?v=atelier3',
      width: 1280,
      height: 800,
      alt: 'Kuyumcu ve Mücevherat Özel Koleksiyon Arayüz Önizlemesi'
    },
    mobileImage: {
      avif: '/demos/kuyumcu-mobile.avif?v=atelier3',
      webp: '/demos/kuyumcu-mobile.webp?v=atelier3',
      width: 780,
      height: 1040,
      alt: 'Kuyumcu ve Mücevherat Mobil Vitrin Arayüzü'
    },
    // Gem / Diamond icon
    svgIconPath: 'M6 3h12l4 7-10 11L2 10l4-7Zm0 0 6 7m6-7-6 7M2 10h20'
  },
  {
    id: 'emlak',
    name: 'Emlak',
    fullName: 'Emlak ve Gayrimenkul',
    color: '#2DD4BF',
    glow: 'rgba(45, 212, 191, 0.42)',
    demoRoute: '/demolar/emlak',
    features: 'Portföy Listeleme • Konum ve İletişim Bilgileri',
    desktopImage: {
      avif: '/demos/emlak-desktop.avif?v=atelier3',
      webp: '/demos/emlak-desktop.webp?v=atelier3',
      width: 1280,
      height: 800,
      alt: 'Emlak ve Gayrimenkul Portföy Listeleme Arayüz Önizlemesi'
    },
    mobileImage: {
      avif: '/demos/emlak-mobile.avif?v=atelier3',
      webp: '/demos/emlak-mobile.webp?v=atelier3',
      width: 780,
      height: 1040,
      alt: 'Emlak ve Gayrimenkul Mobil Portföy Arayüzü'
    },
    // Building / Property icon
    svgIconPath: 'm3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Zm6 13V12h6v10'
  },
  {
    id: 'yoresel-urunler',
    name: 'Yöresel',
    fullName: 'Yöresel ve Doğal Ürünler',
    color: '#E2704A',
    glow: 'rgba(226, 112, 74, 0.45)',
    demoRoute: '/demolar/yoresel-urunler',
    features: 'Doğal Ürün Kataloğu • Sepet Siparişi',
    desktopImage: {
      avif: '/demos/yoresel-urunler-desktop.avif?v=atelier3',
      webp: '/demos/yoresel-urunler-desktop.webp?v=atelier3',
      width: 1280,
      height: 800,
      alt: 'Yöresel ve Doğal Ürünler Katalog Arayüz Önizlemesi'
    },
    mobileImage: {
      avif: '/demos/yoresel-urunler-mobile.avif?v=atelier3',
      webp: '/demos/yoresel-urunler-mobile.webp?v=atelier3',
      width: 780,
      height: 1040,
      alt: 'Yöresel ve Doğal Ürünler Mobil Sipariş Arayüzü'
    },
    // Wheat / Natural Leaf icon
    svgIconPath: 'M11 20A7 7 0 0 1 4 13a7 7 0 0 1 12.3-4.7L20 4l-4.3 3.7A7 7 0 0 1 11 20Zm0 0v-8'
  }
];

export const HERO_SECTORS_MAP = new Map<string, SectorItem>(
  HERO_SECTORS.map((s) => [s.id, s])
);

export const DEFAULT_SECTOR_ID = HERO_SECTORS[0].id;
