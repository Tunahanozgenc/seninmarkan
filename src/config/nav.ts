/**
 * SENİN MARKAN — MERKEZİ GEZİNME VE BAĞLANTI KONFİGÜRASYONU
 * 
 * Tüm header, mobil menü, mega menü, command palette, footer
 * ve PageNav gezinme verisi tek bir merkezden beslenir.
 */

export interface NavItem {
  id: string;
  label: string;
  href: string;
  desc?: string;
  hasDropdown?: boolean;
}

export interface ServiceItem {
  id: string;
  title: string;
  desc: string;
  icon: string;
  href: string;
}

export interface SectorItem {
  id: string;
  title: string;
  desc: string;
  icon: string;
  href: string;
}

export interface SectionItem {
  id: string;
  label: string;
}

export interface SearchEntry {
  id: string;
  title: string;
  desc: string;
  category: 'Sayfalar' | 'Hizmetler' | 'Sektörler' | 'Demolar' | 'Hızlı Eylemler';
  href: string;
  icon: string;
  keywords: string[];
}

/**
 * Ziyaret Sırasına Göre Sayfa Hiyerarşisi (NAV_ORDER)
 * Header menüsü, mobil menü, PageNav ve Footer aynı sırayı paylaşır.
 */
export const NAV_ORDER: NavItem[] = [
  { id: 'home', label: 'Ana Sayfa', href: '/', desc: 'Senin Markan vitrin ve genel bakış' },
  { id: 'hizmetler', label: 'Hizmetler', href: '/hizmetler', desc: 'İşletmenizi büyüten 6 temel dijital çözüm', hasDropdown: true },
  { id: 'paketler', label: 'Paketler', href: '/paketler', desc: 'Net kapsamlı anahtar teslim paketler' },
  { id: 'demolar', label: 'Demolar', href: '/demolar', desc: 'Farklı sektörlere özel 6 örnek demo', hasDropdown: true },
  { id: 'surec', label: 'Süreç', href: '/surec', desc: '4 adımlı şeffaf teslim modeli' },
  { id: 'hakkimizda', label: 'Hakkımızda', href: '/hakkimizda', desc: 'Stüdyo hikayesi ve yaklaşımımız' },
  { id: 'iletisim', label: 'İletişim', href: '/iletisim', desc: 'Doğrudan iletişim ve proje ön görüşmesi' },
];

export const PRIMARY_CTA: NavItem = {
  id: 'teklif',
  label: 'Teklif Al',
  href: '/teklif',
  desc: '4 adımda interaktif kapsam ve teklif sihirbazı'
};

/**
 * 6 Temel Hizmet / Çözüm Bloğu
 */
export const SERVICES: ServiceItem[] = [
  {
    id: 'kurumsal-vitrin',
    title: 'Modern Web Sitesi',
    desc: 'Google ve haritalarda profesyonel kurumsal vitrin',
    icon: 'layout',
    href: '/hizmetler#kurumsal-vitrin'
  },
  {
    id: 'urun-katalogu',
    title: 'Katalog & Ürün Yönetimi',
    desc: 'Fotoğraflı ürünler ve sipariş/talep akışı',
    icon: 'shopping-bag',
    href: '/hizmetler#urun-katalogu'
  },
  {
    id: 'online-randevu',
    title: 'Online Randevu',
    desc: 'Müşterileriniz için pratik online rezervasyon motoru',
    icon: 'calendar',
    href: '/hizmetler#online-randevu'
  },
  {
    id: 'whatsapp-kopru',
    title: 'Sipariş ve İletişim Kanalları',
    desc: 'Form, WhatsApp yönlendirmesi veya telefon ile talep akışı',
    icon: 'whatsapp',
    href: '/hizmetler#iletisim-kanallari'
  },
  {
    id: 'yonetim-paneli',
    title: 'Yönetim Paneli',
    desc: 'Telefondan bile kolay Türkçe yönetim ekranı',
    icon: 'settings',
    href: '/hizmetler#yonetim-paneli'
  },
  {
    id: 'ozel-sistemler',
    title: 'Özel Sistemler',
    desc: 'İş akışınıza özel yazılım mimarisi ve entegrasyon',
    icon: 'sparkles',
    href: '/paketler#paket-ozel'
  }
];

/**
 * 6 Sektörel Örnek Demo Deneyimi
 */
export const SECTORS: SectorItem[] = [
  {
    id: 'berber',
    title: 'Berber & Kuaför',
    desc: 'Online randevu ve usta takvimi',
    icon: 'scissors',
    href: '/demolar/berber'
  },
  {
    id: 'restoran',
    title: 'Restoran & Kafe',
    desc: 'Masa rezervasyonu ve salon planı',
    icon: 'coffee',
    href: '/demolar/restoran'
  },
  {
    id: 'kuyumcu',
    title: 'Kuyumcu & Mücevherat',
    desc: 'Prestijli vitrin ve gramaj hesaplayıcı',
    icon: 'gem',
    href: '/demolar/kuyumcu'
  },
  {
    id: 'guzellik-merkezi',
    title: 'Güzellik Merkezi',
    desc: 'Uzman seçimi ve seans takvimi',
    icon: 'sparkles',
    href: '/demolar/guzellik-merkezi'
  },
  {
    id: 'emlak',
    title: 'Emlak & Gayrimenkul',
    desc: 'Geniş portföy ve kredi hesaplayıcı',
    icon: 'building',
    href: '/demolar/emlak'
  },
  {
    id: 'yoresel-urunler',
    title: 'Yöresel Ürünler & Gıda',
    desc: 'Doğal lezzetler ve sipariş akışı',
    icon: 'shopping-bag',
    href: '/demolar/yoresel-urunler'
  }
];

/**
 * Ana Sayfa Bölüm Rayı Tanımları
 */
export const HOME_SECTIONS: SectionItem[] = [
  { id: 'hero', label: 'Giriş' },
  { id: 'cozumler', label: 'Hizmetler' },
  { id: 'demolar', label: 'Demolar' },
  { id: 'paketler', label: 'Paketler' },
  { id: 'nasil-calisir', label: 'Süreç' },
  { id: 'hakkimizda', label: 'Hakkımızda' },
  { id: 'iletisim-cta', label: 'Teklif' }
];

/**
 * Command Palette (⌘K) İçin Önceden Dizine Eklenmiş Arama Verisi
 */
export const SEARCH_INDEX: SearchEntry[] = [
  // Sayfalar
  {
    id: 'p-home',
    title: 'Ana Sayfa',
    desc: 'Genel vitrin ve stüdyo özeti',
    category: 'Sayfalar',
    href: '/',
    icon: 'home',
    keywords: ['anasayfa', 'giris', 'senin markan']
  },
  {
    id: 'p-hizmetler',
    title: 'Hizmetlerimiz',
    desc: 'İşletmelere özel 6 dijital çözüm',
    category: 'Sayfalar',
    href: '/hizmetler',
    icon: 'layout',
    keywords: ['cozumler', 'neler yapiyoruz', 'web', 'randevu', 'katalog', 'siparis']
  },
  {
    id: 'p-paketler',
    title: 'Çözüm Paketleri',
    desc: 'Tüm paketler ve kapsam karşılaştırması',
    category: 'Sayfalar',
    href: '/paketler',
    icon: 'package',
    keywords: ['fiyat', 'fiyatlar', 'ucret', 'kapsam', 'karsilastirma']
  },
  {
    id: 'p-demolar',
    title: 'Örnek Demo Merkezi',
    desc: '6 sektör için hazırlanmış örnek demolar',
    category: 'Sayfalar',
    href: '/demolar',
    icon: 'smartphone',
    keywords: ['ornekler', 'ornek demo', 'ornek site']
  },
  {
    id: 'p-surec',
    title: 'Nasıl Çalışıyoruz?',
    desc: '4 adımlı şeffaf teslim modeli',
    category: 'Sayfalar',
    href: '/surec',
    icon: 'clock',
    keywords: ['surec', 'nasil calisir', 'teslimat', 'adımlar']
  },
  {
    id: 'p-hakkimizda',
    title: 'Hakkımızda',
    desc: 'Stüdyo hikayesi ve çalışma felsefemiz',
    category: 'Sayfalar',
    href: '/hakkimizda',
    icon: 'info',
    keywords: ['biz kimiz', 'studyo', 'guven', 'kurucu']
  },
  {
    id: 'p-sss',
    title: 'Sıkça Sorulan Sorular',
    desc: 'Teknik detaylar ve merak edilenler',
    category: 'Sayfalar',
    href: '/sss',
    icon: 'help-circle',
    keywords: ['sorular', 'domain', 'hosting', 'panel', 'odeme']
  },
  {
    id: 'p-iletisim',
    title: 'İletişim & Randevu',
    desc: 'Doğrudan mesaj, telefon ve iletişim',
    category: 'Sayfalar',
    href: '/iletisim',
    icon: 'phone',
    keywords: ['telefon', 'whatsapp', 'adres', 'eposta']
  },
  {
    id: 'p-teklif',
    title: 'Hızlı Teklif Sihirbazı',
    desc: '4 adımda net teklif hesaplayın',
    category: 'Sayfalar',
    href: '/teklif',
    icon: 'calculator',
    keywords: ['hesapla', 'sihirbaz', 'maliyet', 'ucretsiz']
  },

  // Hizmetler
  {
    id: 's-web',
    title: 'Modern Web Vitrini',
    desc: 'Hızlı ve modern arayüzlü kurumsal site',
    category: 'Hizmetler',
    href: '/hizmetler#kurumsal-vitrin',
    icon: 'layout',
    keywords: ['sablon tasarim', 'kurumsal site', 'seo', 'hizli site']
  },
  {
    id: 's-katalog',
    title: 'Dijital Ürün Kataloğu',
    desc: 'Ürün sergileme ve sipariş/talep akışı',
    category: 'Hizmetler',
    href: '/hizmetler#urun-katalogu',
    icon: 'shopping-bag',
    keywords: ['katalog', 'stok', 'fiyat listesi', 'urun yonetimi']
  },
  {
    id: 's-randevu',
    title: 'Online Randevu Sistemi',
    desc: '7/24 randevu alma ve uzman takvimi',
    category: 'Hizmetler',
    href: '/hizmetler#online-randevu',
    icon: 'calendar',
    keywords: ['rezervasyon', 'berber', 'kuafor', 'klinik', 'takvim']
  },
  {
    id: 's-whatsapp',
    title: 'Sipariş ve İletişim Kanalları',
    desc: 'Form, WhatsApp yönlendirmesi veya telefon ile esnek talep',
    category: 'Hizmetler',
    href: '/hizmetler#iletisim-kanallari',
    icon: 'whatsapp',
    keywords: ['siparis', 'direkt iletisim', 'talep formu', 'whatsapp']
  },
  {
    id: 's-panel',
    title: 'Sade Türkçe Panel',
    desc: 'Telefondan kolayca içerik güncelleme',
    category: 'Hizmetler',
    href: '/hizmetler#yonetim-paneli',
    icon: 'settings',
    keywords: ['admin', 'turkce panel', 'guncelleme']
  },
  {
    id: 's-ozel',
    title: 'Özel Sistemler',
    desc: 'İhtiyaca özel entegrasyon ve yazılım',
    category: 'Hizmetler',
    href: '/paketler#paket-ozel',
    icon: 'sparkles',
    keywords: ['yazilim', 'entegrasyon', 'api', 'erp']
  },

  // Demolar
  {
    id: 'd-berber',
    title: 'Berber & Kuaför Demosu',
    desc: 'Randevu ve usta seçim akışı',
    category: 'Demolar',
    href: '/demolar/berber',
    icon: 'scissors',
    keywords: ['ıslak tras', 'kuafor', 'sac']
  },
  {
    id: 'd-restoran',
    title: 'Restoran & Bistro Demosu',
    desc: 'QR menü ve masa rezervasyonu',
    category: 'Demolar',
    href: '/demolar/restoran',
    icon: 'coffee',
    keywords: ['kafe', 'cafe', 'bistro', 'qr menu', 'yemek']
  },
  {
    id: 'd-kuyumcu',
    title: 'Kuyumcu & Mücevherat Demosu',
    desc: 'Lüks ürün vitrini ve WhatsApp hattı',
    category: 'Demolar',
    href: '/demolar/kuyumcu',
    icon: 'gem',
    keywords: ['altin', 'mucevher', 'pirlanta', 'taki']
  },
  {
    id: 'd-guzellik',
    title: 'Güzellik Merkezi Demosu',
    desc: 'Hizmet kartları ve seans randevu',
    category: 'Demolar',
    href: '/demolar/guzellik-merkezi',
    icon: 'sparkles',
    keywords: ['klinik', 'bakim', 'lazer', 'cilt']
  },
  {
    id: 'd-emlak',
    title: 'Emlak Portföy Demosu',
    desc: 'Filtreli ilan vitrini ve danışman hattı',
    category: 'Demolar',
    href: '/demolar/emlak',
    icon: 'building',
    keywords: ['gayrimenkul', 'konut', 'kiralik', 'satilik', 'arsa']
  },
  {
    id: 'd-yoresel',
    title: 'Yöresel Ürünler Demosu',
    desc: 'Doğal şarküteri ve sepet akışı',
    category: 'Demolar',
    href: '/demolar/yoresel-urunler',
    icon: 'shopping-bag',
    keywords: ['sarkuteri', 'gida', 'dogal', 'zeytinyagi']
  },

  // Hızlı Eylemler
  {
    id: 'act-teklif',
    title: 'Ücretsiz Ön Analiz & Teklif Al',
    desc: 'İşletme ihtiyacını 4 adımda belirleyin',
    category: 'Hızlı Eylemler',
    href: '/teklif',
    icon: 'calculator',
    keywords: ['fiyat al', 'basla', 'proje']
  },
  {
    id: 'act-iletisim',
    title: 'Teklif Formu',
    desc: 'İletişim formu ile talep iletin',
    category: 'Hızlı Eylemler',
    href: '/iletisim',
    icon: 'info',
    keywords: ['iletisim', 'mesaj', 'form']
  }
];
