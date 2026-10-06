/**
 * SENİN MARKAN — MERKEZİ ÇÖZÜM, HİZMET, MODÜL & DEMO VERİ MODELİ
 * 
 * Tüm bileşenler (ServicesStorytelling, PackagesExperience, QuoteCalculator,
 * DemoShowcase, demolar/index) bu merkezi modelden beslenir.
 */

export interface BusinessType {
  id: string;
  name: string;
  icon: string;
  badge: string;
  description: string;
  suggestedPackageId: string;
  demoRoute: string;
}

export interface ServiceScene {
  step: string;
  id: string;
  badge: string;
  title: string;
  lead: string;
  description: string;
  whyNeeded: string;
  targetAudience: string;
  coreFeatures: string[];
  extraOptions: string[];
  ctaText: string;
  demoRoute: string;
  demoLabel: string;
  type: 'website' | 'katalog' | 'whatsapp' | 'randevu' | 'admin' | 'custom';
}

export interface PackageScope {
  id: string;
  name: string;
  badge: string;
  shortDesc: string;
  idealFor: string;
  whatProblemSolves: string;
  whatCanIDo: string;
  whenToChoose: string;
  scopeNote: string;
  core: string[];
  modules: string[];
  integrations: string[];
  optionalUpgrades: string[];
  suggestedAddons: string[];
  managementScope: string[];
  deliverables: string[];
  growthStage?: string;
  included: string[];
  optional: string[];
  excluded: string[];
  mobileAppStatus: string;
  paymentStatus: string;
  sampleDemoRoute: string;
  sampleDemoLabel: string;
  cta: string;
}

export interface ExclusiveOption {
  id: string;
  label: string;
  desc: string;
  icon?: string;
  group: 'payment-provider' | 'mobile-platform' | 'booking-model';
}

export interface ModuleItem {
  id: string;
  name: string;
  desc: string;
  benefit: string;
  category: 'web' | 'commerce' | 'contact' | 'operations' | 'marketing' | 'management' | 'integration' | 'mobile';
  requiresModuleId?: string;
  exclusiveGroup?: string;
}

export interface DemoItem {
  id: string;
  title: string;
  sector: string;
  category: 'vitrin' | 'ticaret' | 'randevu' | 'kurumsal';
  badge: string;
  badgeColor: string;
  description: string;
  highlights: string[];
  featuresInDemo: string[];
  route: string;
  icon: string;
}

// 1. İŞLETME SEKTÖRLERİ (6 Ana Sektör + Diğer)
export const BUSINESS_TYPES: BusinessType[] = [
  {
    id: 'kuyumcu',
    name: 'Kuyumcu & Mücevherat',
    icon: 'gem',
    badge: 'Lüks & Vitrin',
    description: 'Değerli maden, pırlanta vitrini ve WhatsApp VIP teklif hattı.',
    suggestedPackageId: 'katalog',
    demoRoute: '/demolar/kuyumcu'
  },
  {
    id: 'yoresel',
    name: 'Yöresel Ürünler & Gıda',
    icon: 'shopping-bag',
    badge: 'Doğal Şarküteri',
    description: 'Yöresel lezzetler, soğuk zincir teslimat ve sepetsiz WhatsApp sipariş.',
    suggestedPackageId: 'katalog',
    demoRoute: '/demolar/yoresel-urunler'
  },
  {
    id: 'berber',
    name: 'Berber & Kuaför Salonu',
    icon: 'scissors',
    badge: 'Bakım & Randevu',
    description: 'Stilist seçimi, takvim saatleri ve 7/24 online randevu motoru.',
    suggestedPackageId: 'isletme',
    demoRoute: '/demolar/berber'
  },
  {
    id: 'restoran',
    name: 'Restoran & Bistro / Kafe',
    icon: 'utensils',
    badge: 'Gastronomi & Masa',
    description: 'QR dijital menü, mevsimsel lezzetler ve online masa rezervasyonu.',
    suggestedPackageId: 'isletme',
    demoRoute: '/demolar/restoran'
  },
  {
    id: 'emlak',
    name: 'Emlak & Gayrimenkul',
    icon: 'building',
    badge: 'Portföy & İlan',
    description: 'Filtrelenebilir gayrimenkul portföyü, harita ve danışman yer gösterme talebi.',
    suggestedPackageId: 'katalog',
    demoRoute: '/demolar/emlak'
  },
  {
    id: 'guzellik',
    name: 'Güzellik & Estetik Merkezi',
    icon: 'sparkles',
    badge: 'Klinik & Seans',
    description: 'Cilt/vücut bakım paketleri, uzman hekim/estetisyen randevuları ve kampanyalar.',
    suggestedPackageId: 'isletme',
    demoRoute: '/demolar/guzellik-merkezi'
  },
  {
    id: 'diger',
    name: 'Diğer Yerel İşletme',
    icon: 'layout',
    badge: 'Özel Çözüm',
    description: 'Atölye, klinik, hukuk bürosu, butik imalat ve özel hizmetler.',
    suggestedPackageId: 'vitrin',
    demoRoute: '/demolar'
  }
];

// 2. HİZMETLER STORYTELLING SAHNELERİ (6 Detaylı Çözüm)
export const SERVICE_SCENES: ServiceScene[] = [
  {
    step: '01',
    id: 'web',
    badge: 'MODERN WEB SİTESİ',
    title: 'İşletmenizi ilk bakışta güçlü gösterin.',
    lead: 'Ziyaretçiniz sizi Google’da, Instagram’da veya tavsiye üzerine aradığında karşısına hızlı ve güven veren bir deneyim çıkar.',
    description: 'İşletmenizin ciddiyetini ve kalitesini doğrudan ekrana yansıtan; telefon, tablet ve bilgisayarda uyumlu ve akıcı çalışan modern dijital vitrin.',
    whyNeeded: 'İlk izlenim çok hızlı oluşur. Yavaş veya eski siteler işletmenizi olduğundan küçük ve güvensiz gösterir.',
    targetAudience: 'Dijitalde kurumsal ve profesyonel görünmek isteyen tüm işletmeler.',
    coreFeatures: [
      'Özgün arayüz tasarımı',
      'Mobil-first ve akıcı kod mimarisi',
      'Optimize edilmiş hızlı sayfa açılışı',
      'Google yerel SEO temel standartları',
      'Google Haritalar & doğrudan yol tarifi',
      'WhatsApp hızlı iletişim butonu',
      'Kurumsal işletme ve çalışma saatleri'
    ],
    extraOptions: [
      'Çoklu dil seçeneği (İngilizce, Arapça)',
      'Haber / Blog & Duyuru modülü',
      'Gelişmiş yerel harita optimizasyonu',
      'Özel tanıtım (Landing Page) sayfaları'
    ],
    ctaText: 'Web Çözümünü İnceleyin',
    demoRoute: '/demolar',
    demoLabel: 'Örnek Demoları Gör',
    type: 'website'
  },
  {
    step: '02',
    id: 'katalog',
    badge: 'ÜRÜN & HİZMET KATALOĞU',
    title: 'Ürünlerinizi sadece göstermeyin. Dijital vitrininizi yönetin.',
    lead: 'Ürünlerinizi fotoğraf, açıklama, kategori ve stok durumuyla profesyonelce sergileyin.',
    description: 'Bir üründe veya fiyatta değişiklik olduğunda sitenin kodunu değiştirmek zorunda kalmazsınız. Ziyaretçileriniz kategorilere göre filtreleme yapar, aradığını hemen bulur.',
    whyNeeded: 'Müşteriler ne sattığınızı net göremediğinde arama motorundan başka dükkana geçer.',
    targetAudience: 'Fiziksel veya dijital ürün/hizmet sergileyen kuyumcu, şarküteri, butik ve mağazalar.',
    coreFeatures: [
      'Kategori ve alt kategori yönetimi',
      'Detaylı ürün kartları ve fotoğraf galerisi',
      'Filtreleme, arama ve sıralama mekanizması',
      'Stok ve fiyat durumu bilgilendirmesi',
      'Ürüne özel hızlı soru sorma bağlantısı',
      'Mobil cihazlarda hızlı kaydırma vitrini'
    ],
    extraOptions: [
      'Çoklu varyant (Renk, ebat, gramaj)',
      'İndirimli ürün & vitrin öne çıkarma',
      'İndirilebilir ürün kataloğu (PDF)',
      'Toplu ürün içe/dışa aktarma'
    ],
    ctaText: 'Katalog Çözümünü İnceleyin',
    demoRoute: '/demolar/yoresel-urunler',
    demoLabel: 'Yöresel Katalog Demosu',
    type: 'katalog'
  },
  {
    step: '03',
    id: 'whatsapp',
    badge: 'DOĞRUDAN İLETİŞİM KÖPRÜSÜ',
    title: 'Müşteriniz size doğrudan kanallarla ulaşsın.',
    lead: 'Müşteriniz ilgilendiği ürünün detay sayfasındayken tek tıkla tercih ettiğiniz iletişim kanalına yönlendirilir; ürün kodu ve adı hazır taslakta yer alır.',
    description: 'Gereksiz uzun iletişim formlarını ve cevapsız mailleri geride bırakın. Ziyaretçiyi tercih ettiğiniz doğrudan kanalda (form, telefon veya mesaj) karşılayın.',
    whyNeeded: 'Ziyaretçiyi uzun formlarla yormak yerine doğrudan iletişime çekerek dönüşüm ihtimalini artırır.',
    targetAudience: 'Hızlı iletişim, özel fiyatlandırma veya doğrudan sipariş alan yerel işletmeler.',
    coreFeatures: [
      'Ürün bazlı hazır mesaj veya talep taslağı',
      'Hızlı teklif ve bilgi alma bağlantısı',
      'Önceden tanımlı hazır soru kalıpları',
      'Mobil ekranda sabit hızlı erişim butonu',
      'Masa rezervasyonu ve randevu yönlendirmesi'
    ],
    extraOptions: [
      'Çoklu temsilci / departman yönlendirme',
      'Çalışma saatleri dışı bilgilendirme metni',
      'Katalog yönlendirme entegrasyonu'
    ],
    ctaText: 'İletişim Çözümünü İnceleyin',
    demoRoute: '/demolar/kuyumcu',
    demoLabel: 'Kuyumcu İletişim Demosu',
    type: 'whatsapp'
  },
  {
    step: '04',
    id: 'randevu',
    badge: 'RANDEVU & REZERVASYON',
    title: 'Randevularınızı telefon trafiğinden çıkarın.',
    lead: 'Müşteriniz hizmeti, uzmanı ve takviminizdeki boş saat dilimlerini görerek 7/24 randevu veya masa rezervasyonu oluştursun.',
    description: 'Hizmet süresi, çalışan bazlı müsaitlik ve randevu aralıkları sizin kontrolünüzdedir. Gelen talepler panelinize ve belirlediğiniz iletişim hattına iletilir.',
    whyNeeded: 'Telefon meşgulken veya dükkan kapalıyken bile müşteri kaybetmenizi önler.',
    targetAudience: 'Berber, kuaför, klinik, güzellik merkezi, restoran ve danışmanlık işletmeleri.',
    coreFeatures: [
      'Hizmet ve bakım paketi seçimi',
      'Personel / stilist / hekim tercihi',
      'Tarih ve müsait saat aralığı seçici',
      'Kişiselleştirilmiş randevu talep özeti',
      'Masa rezervasyonu kişi sayısı & konum tercihi'
    ],
    extraOptions: [
      'SMS & E-posta hatırlatma altyapısı',
      'Grup randevusu / özel etkinlik takvimi',
      'Çalışma saatleri ve resmi tatil kilitleri'
    ],
    ctaText: 'Randevu Sistemini İnceleyin',
    demoRoute: '/demolar/berber',
    demoLabel: 'Berber Randevu Demosu',
    type: 'randevu'
  },
  {
    step: '05',
    id: 'admin',
    badge: 'KOLAY YÖNETİM PANELİ',
    title: 'Sitenizi her değişiklikte bize ihtiyaç duymadan yönetin.',
    lead: 'Ürünlerinizi, fiyatlarınızı, çalışma saatlerinizi ve fotoğraflarınızı telefonunuzdan bile güncelleyin.',
    description: 'Teknik bilgiye, karmaşık eğitimlere veya her defasında yazılımcı çağırmaya son. Sade Türkçe yönetim ekranınızdan kolayca değişiklik yapabilirsiniz.',
    whyNeeded: 'İşletmenizin hızını kesmez; her küçük değişiklik için bağımlı kalmazsınız.',
    targetAudience: 'Menüsünü, fiyatlarını veya ürün vitrinini sık güncelleyen tüm işletmeler.',
    coreFeatures: [
      'Sade ve anlaşılır Türkçe yönetim ekranı',
      'Kolayca yeni ürün ekleme, çıkarma ve fiyat güncelleme',
      'Medya kütüphanesi & fotoğraf yükleme',
      'Gelen randevu ve teklif taleplerini listeleme',
      'Duyuru ve tatil bildirimleri yönetimi',
      'Akıllı telefon ve tabletten tam erişim'
    ],
    extraOptions: [
      'Kullanıcı rolleri ve yetkilendirme (Yönetici / Personel)',
      'İçerik taslak kaydetme ve zamanlı yayın',
      'Güncelleme ve işlem geçmişi (Audit log)'
    ],
    ctaText: 'Yönetim Panelini İnceleyin',
    demoRoute: '/demolar/restoran',
    demoLabel: 'Restoran Menü & Yönetim Demosu',
    type: 'admin'
  },
  {
    step: '06',
    id: 'custom',
    badge: 'ÖZEL DİJİTAL SİSTEMLER',
    title: 'İhtiyacınız standartların dışındaysa sistemi size göre tasarlayalım.',
    lead: 'İşletmenizin kendine has operasyonları için özel müşteri ekranları, takip sistemleri ve entegrasyonlar geliştiriyoruz.',
    description: 'Hazır paketlerin karşılayamadığı özel iş modellerinde, süreçlerinizi dijitalleştiren ölçeklenebilir altyapıyı birlikte inşa ederiz.',
    whyNeeded: 'Rakiplerinizden ayrışmanızı ve operasyonel iş yükünüzü hafifletmenizi sağlar.',
    targetAudience: 'Büyüyen, şubeli veya kendine özel bir iş akışı yürüten işletmeler.',
    coreFeatures: [
      'İşletmeye özel gösterge paneli (Dashboard)',
      'Müşteri ve sipariş takip mekanizması',
      'Harici CRM, muhasebe veya ERP özel API bağlantısı',
      'Çoklu şube ve personel yetkilendirmesi',
      'Gelişmiş analitik ve raporlama altyapısı'
    ],
    extraOptions: [
      'Özel müşteri sadakat ve puan altyapısı',
      'Kişiselleştirilmiş müşteri giriş portalı',
      'Özel iş akışı otomasyonları (Webhook / API)'
    ],
    ctaText: 'Özel Projenizi Konuşalım',
    demoRoute: '/demolar/emlak',
    demoLabel: 'Emlak Portföy Demosu',
    type: 'custom'
  }
];

// 3. MERKEZİ PAKET KAPSAMLARI (Açık Fiyat Yok — Kapsam Temelli)
export const PACKAGES: PackageScope[] = [
  {
    id: 'vitrin',
    name: 'Dijital Vitrin',
    badge: 'Hızlı başlangıç',
    shortDesc: 'İşletmesini dijitalde profesyonelce temsil etmek ve müşteriyi doğrudan WhatsApp hattına bağlamak isteyenler için.',
    idealFor: 'Yerel dükkanlar, butik hizmetler, danışmanlar, atölyeler ve kurumsal ilk adım.',
    whatProblemSolves: 'İşletmenizin internetteki dağınık veya eksik görüntüsünü düzenli bir yapıya kavuşturur; müşteriye güven veren, hızlı ve modern bir kurumsal varlık kazandırır.',
    whatCanIDo: 'İşletmenizin internette profesyonel görünmesini ve harita ya da arama motoru üzerinden arayanların doğrudan iletişim kanallarınıza ulaşmasını sağlar.',
    whenToChoose: 'Öncelikli ihtiyacınız zengin bir ürün kataloğu veya randevu değil, işletmenizi en güçlü şekilde tanıtan prestijli bir web sitesi ise.',
    scopeNote: 'Tüm temel bileşenleri kapsayan anahtar teslim kurulum.',
    core: [
      'Özel kurumsal responsive web tasarımı',
      'Mobil öncelikli hızlı mimari',
      'Google SEO temel altyapısı & Harita kaydı',
      'Google Haritalar & Yol Tarifi',
      'Kurumsal işletme tanıtımı & Galeri'
    ],
    modules: [
      'Hızlı iletişim ve teklif formu',
      'Doğrudan WhatsApp bağlantısı',
      'Sosyal medya hesap bağlantıları',
      'Hizmet listeleme alanı'
    ],
    integrations: [
      'Google Haritalar',
      'WhatsApp Direkt Sohbet'
    ],
    optionalUpgrades: [
      'Çoklu dil seçeneği',
      'Blog & haber modülü',
      'Gelişmiş yerel SEO'
    ],
    suggestedAddons: ['coklu-dil', 'blog-haber'],
    managementScope: [
      'İşletme iletişim ve adres bilgileri güncelleme',
      'Hakkımızda ve tanıtım metinlerini düzenleme',
      'Fotoğraf galerisi ve mekan görsellerini yükleme/değiştirme',
      'Hizmet listesi ve açıklama alanlarını güncelleme',
      'Çalışma saatleri ve tatil duyuruları girme'
    ],
    deliverables: [
      'Canlı ve mobil-first kurumsal web sitesi',
      'Yönetim erişimi (İletişim, metin ve galeri kontrolü)',
      'Responsive modern arayüz (Telefon, tablet, masaüstü uyumlu)',
      'Temel Google SEO ve Harita yerel optimizasyon altyapısı',
      'Yayına alma hazırlığı, SSL güvenlik sertifikası ve alan adı bağlantısı',
      'Test edilmiş WhatsApp hızlı iletişim ve teklif formu akışları',
      'Kısa ve sade Türkçe panel kullanım anlatımı'
    ],
    growthStage: '01. Adım: Kurumsal Başlangıç',
    included: [
      'Özel kurumsal responsive web tasarımı',
      'Türkçe sade yönetim paneli (İçerik, görsel ve iletişim)',
      'Google SEO temel altyapısı & Harita kaydı',
      'Doğrudan WhatsApp iletişim köprüsü',
      'Hızlı iletişim ve teklif formu',
      'Mobil öncelikli hızlı kodlama mimarisi'
    ],
    optional: [
      'Çoklu dil seçeneği (İngilizce/Arapça)',
      'Blog & sektörel haber modülü',
      'Gelişmiş yerel SEO & Schema çalışması'
    ],
    excluded: [
      'Dinamik ürün / stok kataloğu (Ek kapsam olarak Katalog & Yönetim paketinde planlanabilir)',
      'Online randevu & takvim motoru (Ek kapsam olarak İşletme Araçları paketinde planlanabilir)',
      'Online ödeme altyapısı (Ek kapsam olarak tek sağlayıcı ile planlanabilir)',
      'Native mobil uygulama (Ek kapsam olarak bağımsız mobil proje şeklinde planlanabilir)'
    ],
    mobileAppStatus: 'Web siteniz mobil uyumludur. Play Store / App Store için native mobil uygulama bu pakete dahil değildir; ayrı bir geliştirme seçeneğidir.',
    paymentStatus: 'Bu pakette online ödeme altyapısı bulunmaz; müşteri talepleri doğrudan WhatsApp ve iletişim formu üzerinden yürütülür.',
    sampleDemoRoute: '/demolar',
    sampleDemoLabel: 'Demoları İncele',
    cta: 'Bu Kapsamı Seçin'
  },
  {
    id: 'katalog',
    name: 'Katalog & Yönetim',
    badge: 'Katalog ve satış',
    shortDesc: 'Ürün veya hizmetlerini kategorilerle sergilemek, fiyatlarını ve stoklarını telefonundan kolayca güncellemek isteyenler için.',
    idealFor: 'Kuyumcu, şarküteri, emlak ofisi, butik üretici ve zengin ürün gamına sahip işletmeler.',
    whatProblemSolves: 'Ürünlerinizi sosyal medya karmaşasından kurtarır; fotoğrafları, fiyatları, kategorileri ve stok durumunu kendi kontrol edebileceğiniz organize bir dijital vitrine dönüştürür.',
    whatCanIDo: 'Ürünlerinizi kendiniz yönetebileceğiniz, ziyaretçinin kategorilere göre inceleyip ürünün adıyla sipariş veya bilgi talebi iletebileceği (Form, WhatsApp veya telefon; siz seçersiniz) dinamik vitrin sağlar.',
    whenToChoose: 'Çok sayıda ürün, model veya portföy sergiliyorsanız ve fiyat/stok güncellemelerini yazılımcıya bağımlı olmadan telefonunuzdan kendiniz yapmak istiyorsanız.',
    scopeNote: 'Katalog modülü ve bağımsız yönetim panelini içeren tam paket.',
    core: [
      'Dijital Vitrin paketinin tüm özellikleri',
      'Ürün & hizmet katalog mimarisi',
      'Kategori, alt kategori ve filtreleme',
      'Zengin ürün detay kartları',
      'Sade Türkçe yönetim paneli'
    ],
    modules: [
      'Telefon ve tabletten kolay yönetim',
      'Fiyat, stok ve açıklama güncelleme',
      'Medya ve fotoğraf yükleme alanı',
      'Ürün bazlı doğrudan sipariş ve mesaj yönlendirmesi'
    ],
    integrations: [
      'Google Haritalar',
      'Doğrudan Sipariş & Mesaj Entegrasyonu (Form / WhatsApp / Telefon)',
      'Sosyal Medya Vitrini'
    ],
    optionalUpgrades: [
      'Alışveriş sepeti modülü',
      'Online tekli ödeme sağlayıcı entegrasyonu (Shopier/iyzico)',
      'Çoklu varyant (Gramaj, renk, boyut)'
    ],
    suggestedAddons: ['sepet', 'online-odeme'],
    managementScope: [
      'Dijital Vitrin panelindeki tüm içerik yetenekleri',
      'Sınırsız ürün/hizmet ekleme, silme ve düzenleme',
      'Kategori ve alt kategori ağacı oluşturma',
      'Fiyat, gramaj, stok durumu ve ürün açıklaması güncelleme',
      'Medya kütüphanesine doğrudan telefondan ürün fotoğrafı yükleme',
      'Ürünleri tek tıkla vitrinde öne çıkarma veya gizleme'
    ],
    deliverables: [
      'Canlı ve mobil-first ürün & hizmet kataloğu web sitesi',
      'Yönetim erişimi (Kategori, ürün, fiyat, açıklama ve stok kontrolü)',
      'Responsive zengin filtreleme ve görsel ürün kartları',
      'Temel SEO ve ürün sayfaları Google arama indeksleme hazırlığı',
      'Yayına alma hazırlığı ve telefon uyumluluk testleri',
      'Ürün bazlı doğrudan sipariş ve talep köprüsü (Form, WhatsApp veya telefon)',
      'Telefondan ürün ekleme ve fiyat güncelleme video/görsel rehberi'
    ],
    growthStage: '02. Adım: Katalog & Satış',
    included: [
      'Dijital Vitrin paketinin tüm özellikleri',
      'Dinamik ürün ve hizmet kataloğu mimarisi',
      'Kategori, alt kategori ve hızlı arama filtreleri',
      'Detaylı ürün kartları ve fotoğraf galerisi',
      'Gelişmiş ürün yönetim paneli (Mobil uyumlu)',
      'Ürüne özel doğrudan sipariş veya talep köprüsü (seçtiğiniz kanal)'
    ],
    optional: [
      'Alışveriş sepeti ve sipariş toplama modülü',
      'Tekli online ödeme sağlayıcı entegrasyonu (Shopier / iyzico)',
      'Çoklu varyant (Renk, ebat, gramaj)',
      'İndirilebilir PDF ürün kataloğu'
    ],
    excluded: [
      'Online randevu ve personel takvimi (Ek kapsam olarak İşletme Araçları paketinde planlanabilir)',
      'Harici ERP / Muhasebe derin API köprüsü (Ek kapsam olarak Özel Sistem paketinde planlanabilir)',
      'Native mobil uygulama (Ek kapsam olarak bağımsız mobil proje şeklinde planlanabilir)'
    ],
    mobileAppStatus: 'Web siteniz ve yönetim paneliniz telefonda akıcı çalışır. Play Store / App Store için native mobil uygulama ayrı bir geliştirme seçeneğidir.',
    paymentStatus: 'Standart olarak sepetsiz WhatsApp sipariş akışı kuruludur. İsteğe bağlı olarak tek bir ödeme sağlayıcısı (Shopier veya iyzico) entegre edilebilir.',
    sampleDemoRoute: '/demolar/kuyumcu',
    sampleDemoLabel: 'Kuyumcu & Yöresel Ürünler Demosu',
    cta: 'Bu Kapsamı Seçin'
  },
  {
    id: 'isletme',
    name: 'İşletme Araçları',
    badge: 'Operasyon',
    shortDesc: 'Randevu, masa rezervasyonu ve operasyonel iş akışlarını dijitale taşımak isteyen hizmet işletmeleri için.',
    idealFor: 'Berber, kuaför salonu, klinik, restoran, kafe ve rezervasyonlu çalışanlar.',
    whatProblemSolves: 'Sürekli çalan telefon trafiğini, kaçan randevuları ve çakışan masa rezervasyonlarını organize bir dijital takvim sistemine dönüştürür.',
    whatCanIDo: 'Web siteniz işletmenizin günlük operasyonlarına dahil olur; müşterileriniz 7/24 randevu oluşturur veya masa ayırtır, siz de panelden tek bakışta yönetirsiniz.',
    whenToChoose: 'İşletmenizde randevu, saat uygunluğu, personel seçimi veya masa rezervasyonu gibi operasyonel süreçler varsa.',
    scopeNote: 'Randevu/rezervasyon motoru ve operasyonel araçları kapsar.',
    core: [
      'Katalog & Yönetim paketinin tüm özellikleri',
      'Online randevu & rezervasyon motoru',
      'Personel / stilist / hekim seçimi',
      'Hizmet süresi ve uygunluk saatleri',
      'Masa rezervasyonu kişi sayısı modülü'
    ],
    modules: [
      'Gelen talepleri yönetim panelinde izleme',
      'Otomatik WhatsApp onay taslağı',
      'Dinamik çalışma saatleri ve tatil takvimi',
      'Müşteri talep geçmişi listesi'
    ],
    integrations: [
      'WhatsApp Randevu Köprüsü',
      'Google Haritalar',
      'E-posta Bildirim Altyapısı'
    ],
    optionalUpgrades: [
      'SMS bildirim entegrasyonu',
      'Ön ödeme / kapora tahsilat modülü',
      'Grup rezervasyonu & etkinlik planlayıcı'
    ],
    suggestedAddons: ['sms-bildirim', 'online-odeme'],
    managementScope: [
      'Katalog & Yönetim panelindeki tüm özellikler',
      'Çalışma saatleri, mola dilimleri ve tatil günleri takvimi',
      'Personel / stilist / uzman tanımlama ve yetkilendirme',
      'Gelen randevu ve masa rezervasyonu taleplerini onaylama/reddetme',
      'Müşteri iletişim ve randevu geçmişi listesini görüntüleme',
      'Kampanya ve duyuru bildirimleri yönetimi'
    ],
    deliverables: [
      'Mobil öncelikli kurumsal web sitesi ve online randevu motoru',
      'Yönetim erişimi (Gelen talepler, personel ve randevu takvimi kontrolü)',
      'Responsive arayüz (Stilist/uzman seçimi, müsait saat aralığı gösterimi)',
      'Temel SEO ve yerel randevu arama altyapısı yapılandırması',
      'Yayına alma hazırlığı ve randevu çakışma önleme testleri',
      'Test edilmiş randevu bilgilendirme akışı',
      'Takvim yönetimi, tatil kilitleri ve personel tanımlama anlatımı'
    ],
    growthStage: '03. Adım: Randevu & Operasyon',
    included: [
      'Katalog & Yönetim paketinin tüm yetenekleri',
      'Online randevu ve masa rezervasyon motoru',
      'Personel / stilist / uzman tercih mekanizması',
      'Dinamik müsait saat aralığı göstergesi',
      'Operasyonel yönetim paneli & dashboard',
      'Randevu bilgilendirme ve yönlendirme köprüsü'
    ],
    optional: [
      'SMS bildirim entegrasyonu',
      'Ön ödeme / kapora tahsilat modülü',
      'Grup rezervasyonu ve özel etkinlik takvimi',
      'Müşteri sadakat / puan takip altyapısı'
    ],
    excluded: [
      'Harici ERP / muhasebe yazılımı derin API entegrasyonu (Ek kapsam olarak Özel Sistem paketinde planlanabilir)',
      'Native mobil uygulama (Ek kapsam olarak bağımsız mobil proje şeklinde planlanabilir)'
    ],
    mobileAppStatus: 'Müşterileriniz telefondan tek tıkla randevu alır, siz telefonunuzdan paneli yönetirsiniz. Gerçek App Store / Play Store native uygulaması ayrı projedir.',
    paymentStatus: 'Randevu onayında kapora veya tam ödeme alınmak istenirse tek bir ödeme sağlayıcı (Shopier veya iyzico) eklenebilir; aksi halde ödemesiz onay çalışır.',
    sampleDemoRoute: '/demolar/berber',
    sampleDemoLabel: 'Berber & Restoran Demosu',
    cta: 'Bu Kapsamı Seçin'
  },
  {
    id: 'ozel',
    name: 'Özel Sistem',
    badge: 'Özel mimari',
    shortDesc: 'Standart hazır çözümlerin yetersiz kaldığı, özel iş akışları ve entegrasyonlar gerektiren işletmeler için sıfırdan mimari.',
    idealFor: 'Büyüyen markalar, çok şubeli işletmeler, özel sadakat veya özel CRM ihtiyacı olanlar.',
    whatProblemSolves: 'Hazır hiçbir paketin ve şablonun tam karşılayamadığı özgün iş süreçlerinizi dijitalleştirir, operasyonel iş yükünüzü hafifletir.',
    whatCanIDo: 'Standart paketlerin dışında işletmenizin çalışma şekline tam uyumlu, genişletilebilir ve bağımsız özel dijital mimari oluşturulur.',
    whenToChoose: 'İşletmenizin kendine has müşteri takip, şube, API bağlantısı veya özel operasyon modeli standart kalıplara sığmıyorsa.',
    scopeNote: 'İşletmeye özel analiz, tasarım ve geliştirme süreci.',
    core: [
      'İşletme Araçları paketinin tüm yetenekleri',
      'Sıfırdan işletmeye özel yazılım mimarisi',
      'Özel dashboard ve raporlama paneli',
      'Çoklu şube ve personel yetkilendirme',
      'Harici API, ERP veya muhasebe entegrasyonu'
    ],
    modules: [
      'Müşteri takip ve özel sipariş akışları',
      'Aktivite geçmişi ve detaylı kayıt tutma',
      'Özel güvenlik ve veri izolasyonu',
      'İsteğe bağlı native mobil uygulama (Flutter)'
    ],
    integrations: [
      'Özel API Entegrasyonları',
      'Özel Sanal POS & Banka Bağlantısı',
      'Kargo & Lojistik Entegrasyonu'
    ],
    optionalUpgrades: [
      'Android & iOS Native Mobil Uygulama',
      'Özel Müşteri Sadakat & Puan Altyapısı',
      'Otomatik Webhook Bildirimleri'
    ],
    suggestedAddons: ['mobil-android', 'mobil-ios', 'ozel-api'],
    managementScope: [
      'İşletmenizin ihtiyaç analizine göre sıfırdan tasarlanan dashboard',
      'Çoklu şube, departman ve personel bazlı yetkilendirme (Roller)',
      'Gelişmiş veri filtreleme, Excel/PDF dışa aktarma ve raporlama',
      'Müşteri işlem geçmişi ve personel hareketleri kayıtları (Audit log)',
      'Harici CRM, muhasebe veya ERP yazılımlarıyla veri senkronizasyon ekranı'
    ],
    deliverables: [
      'İşletmenize özel mimariyle sıfırdan geliştirilmiş anahtar teslim web platformu',
      'Yönetim erişimi (Özelleştirilmiş gösterge paneli ve personel yetkilendirme rolleri)',
      'Responsive arayüz ve işletme akışına özel müşteri işlem ekranları',
      'İleri düzey teknik SEO, hız optimizasyonu ve veri güvenliği izolasyonu',
      'Yayına alma hazırlığı, sunucu konfigürasyonu ve uçtan uca senaryo testleri',
      'Harici API, ERP, muhasebe veya kargo entegrasyon altyapısı köprüsü',
      'Özel sistem mimarisi teslimatı, yönetici eğitimi ve teknik dokümantasyon'
    ],
    growthStage: '04. Adım: Özel Mimari & Entegrasyon',
    included: [
      'İşletme Araçları paketinin tüm yetenekleri',
      'Sıfırdan işletmeye özel yazılım mimarisi',
      'Özel gösterge paneli (Dashboard) ve raporlama',
      'Çoklu şube ve personel rol yetkilendirmesi',
      'Genişletilebilir özel API bağlantı altyapısı'
    ],
    optional: [
      'Native Android ve iOS mobil uygulama (Flutter)',
      'Harici CRM, muhasebe veya ERP özel API köprüsü',
      'Özel webhook ve anlık operasyon bildirimleri',
      'Özel sadakat ve bayi yönetim mekanizması'
    ],
    excluded: [
      'Tek bir hazır şablon veya üçüncü parti SaaS bağımlılığı (Tamamen bağımsız kodlanır)'
    ],
    mobileAppStatus: 'İsteğe bağlı olarak Flutter ile sıfırdan hem iOS hem Android için native mobil uygulama geliştirilebilir ve marketlere teslim edilir.',
    paymentStatus: 'Özel sanal POS, banka entegrasyonu veya tercih edilen tekil ödeme geçidi işletmenizin ticari yapısına göre kurulur.',
    sampleDemoRoute: '/demolar/emlak',
    sampleDemoLabel: 'Emlak Portföy Demosu',
    cta: 'Özel Sistemi Konuşalım'
  }
];

// 4. PAKET KARŞILAŞTIRMA MATRİSİ (Dahil, Eklenebilir, Ayrı Seçenek / Kapsam Dışı)
export interface MatrixRow {
  category: string;
  feature: string;
  desc: string;
  vitrin: 'included' | 'optional' | 'custom' | 'none';
  katalog: 'included' | 'optional' | 'custom' | 'none';
  isletme: 'included' | 'optional' | 'custom' | 'none';
  ozel: 'included' | 'optional' | 'custom' | 'none';
}

export const PACKAGE_COMPARISON_MATRIX: MatrixRow[] = [
  {
    category: 'Web & Görünüm',
    feature: 'Özel Kurumsal Web Tasarımı',
    desc: 'Mobil-first, hızlı açılan ve markanıza özel arayüz tasarımı.',
    vitrin: 'included',
    katalog: 'included',
    isletme: 'included',
    ozel: 'included'
  },
  {
    category: 'Web & Görünüm',
    feature: 'Google SEO & Harita Entegrasyonu',
    desc: 'Bölgenizdeki aramalar ve harita konumu için teknik zemin.',
    vitrin: 'included',
    katalog: 'included',
    isletme: 'included',
    ozel: 'included'
  },
  {
    category: 'Yönetim',
    feature: 'İçerik & Görsel Yönetim Paneli',
    desc: 'Metinleri, çalışma saatlerini ve fotoğrafları telefondan güncelleme.',
    vitrin: 'included',
    katalog: 'included',
    isletme: 'included',
    ozel: 'included'
  },
  {
    category: 'Ticaret',
    feature: 'Dinamik Ürün / Hizmet Kataloğu',
    desc: 'Kategori, filtre ve ürün kartlarıyla dijital vitrin mimarisi.',
    vitrin: 'none',
    katalog: 'included',
    isletme: 'included',
    ozel: 'included'
  },
  {
    category: 'Yönetim',
    feature: 'Ürün & Stok & Fiyat Yönetimi',
    desc: 'Panelden kolayca yeni ürün ekleme, fiyat/stok güncelleme.',
    vitrin: 'none',
    katalog: 'included',
    isletme: 'included',
    ozel: 'included'
  },
  {
    category: 'İletişim',
    feature: 'Ürüne Özel Sipariş ve Talep Köprüsü',
    desc: 'Ziyaretçinin ilgilendiği ürün adı ve koduyla seçtiğiniz kanaldan (Form, WhatsApp veya telefon) mesaj açılması.',
    vitrin: 'none',
    katalog: 'included',
    isletme: 'included',
    ozel: 'included'
  },
  {
    category: 'Operasyon',
    feature: '7/24 Online Randevu & Rezervasyon',
    desc: 'Hizmet seçimi, uygun saat aralıkları ve masa rezervasyon motoru.',
    vitrin: 'none',
    katalog: 'optional',
    isletme: 'included',
    ozel: 'included'
  },
  {
    category: 'Operasyon',
    feature: 'Personel / Stilist / Uzman Takvimi',
    desc: 'Müşterinin uzman tercih edebilmesi ve çalışan bazlı randevu akışı.',
    vitrin: 'none',
    katalog: 'optional',
    isletme: 'included',
    ozel: 'included'
  },
  {
    category: 'Yönetim',
    feature: 'Operasyon Dashboard & Talep Takibi',
    desc: 'Gelen randevu ve taleplerin durumunu tek ekrandan yönetme.',
    vitrin: 'none',
    katalog: 'none',
    isletme: 'included',
    ozel: 'included'
  },
  {
    category: 'Özel Mimari',
    feature: 'Özel API, ERP & Muhasebe Bağlantısı',
    desc: 'Kullandığınız ticari yazılımlarla özel çift yönlü veri akışı.',
    vitrin: 'none',
    katalog: 'none',
    isletme: 'optional',
    ozel: 'included'
  },
  {
    category: 'Ödeme',
    feature: 'Online Ödeme Sağlayıcı (Tek Seçim)',
    desc: 'Shopier, iyzico veya Stripe ile kapora/ödeme (Ayrı modül seçimidir).',
    vitrin: 'none',
    katalog: 'optional',
    isletme: 'optional',
    ozel: 'optional'
  },
  {
    category: 'Mobil',
    feature: 'Native Mobil Uygulama (Android / iOS)',
    desc: 'Play Store ve App Store için bağımsız uygulama (Ayrı geliştirme projesidir).',
    vitrin: 'custom',
    katalog: 'custom',
    isletme: 'custom',
    ozel: 'custom'
  }
];

// 5. YÖNETİM PANELİ KAPSAM SEVİYELERİ
export interface ManagementLevel {
  packageId: string;
  packageName: string;
  badge: string;
  summary: string;
  capabilities: string[];
}

export const MANAGEMENT_LEVELS: ManagementLevel[] = [
  {
    packageId: 'vitrin',
    packageName: 'Dijital Vitrin',
    badge: 'Temel Kurumsal Yönetim',
    summary: 'İşletmenizin vitrin bilgilerini ve görsellerini bağımsız güncellemenizi sağlar.',
    capabilities: [
      'İşletme telefon, WhatsApp ve adres bilgilerini güncelleme',
      'Hakkımızda ve tanıtım metinlerini dilediğiniz an düzenleme',
      'Mekan ve çalışma fotoğraflarını telefondan galeriye yükleme',
      'Hizmet alanları ve çalışma saatleri duyurularını değiştirme',
      'Sosyal medya hesap bağlantılarını tek tıkla güncelleme'
    ]
  },
  {
    packageId: 'katalog',
    packageName: 'Katalog & Yönetim',
    badge: 'Zengin Ürün & Stok Yönetimi',
    summary: 'Ürünlerinizi, fiyatlarınızı ve stok durumunuzu yazılımcıya ihtiyaç duymadan yönetin.',
    capabilities: [
      'Dijital Vitrin seviyesindeki tüm yönetim yetenekleri',
      'Sınırsız yeni ürün/hizmet kartı ekleme, silme ve düzenleme',
      'Kategori ve alt kategori ağacını dinamik yönetme',
      'Fiyat, gramaj, indirim ve stok durumu alanlarını dilediğiniz an güncelleme',
      'Doğrudan telefon kamerasından ürün fotoğrafı yükleme',
      'Ürünleri tek tıkla vitrinde öne çıkarma veya yayından kaldırma'
    ]
  },
  {
    packageId: 'isletme',
    packageName: 'İşletme Araçları',
    badge: 'Operasyonel Randevu & Ekip Yönetimi',
    summary: 'Müşteri randevuları, personel çalışma saatleri ve talepleri tek ekranda toplayın.',
    capabilities: [
      'Katalog & Yönetim seviyesindeki tüm yetenekler',
      'Personel / stilist / uzman ekleme ve çalışma saatleri atama',
      'Gelen randevu ve masa rezervasyonu taleplerini onaylama/reddetme',
      'Resmi tatil günleri ve özel kapalı saatler kilitleri oluşturma',
      'Müşteri iletişim ve randevu geçmişi listesini görüntüleme',
      'Önemli duyuru ve kampanya bannerlarını panelden yönetme'
    ]
  },
  {
    packageId: 'ozel',
    packageName: 'Özel Sistem',
    badge: 'İşletmeye Özel Mimari Dashboard',
    summary: 'Standart kalıpların dışında, iş modelinize göre sıfırdan kodlanan özel panel.',
    capabilities: [
      'İşletmenizin operasyonel iş akışına özel gösterge paneli (Dashboard)',
      'Çoklu şube, departman ve personel bazlı yetkilendirme (Roller)',
      'Gelişmiş veri filtreleme, Excel/PDF dışa aktarma ve raporlama',
      'Müşteri işlem geçmişi ve personel hareketleri kayıtları (Audit log)',
      'Harici CRM, muhasebe veya ERP yazılımlarıyla veri senkronizasyon ekranı'
    ]
  }
];

// 6. PROJE TESLİMİNDE VERİLENLER (Net ve Güvenilir Teslim Kapsamı)
export const DELIVERY_ITEMS = [
  {
    step: '01',
    title: 'Özel Web Sitesi',
    desc: 'Mobil, tablet ve bilgisayarda hızlı çalışan, Google standartlarına uygun anahtar teslim web arayüzü.'
  },
  {
    step: '02',
    title: 'Türkçe Sade Yönetim Paneli',
    desc: 'Seçtiğiniz çözüm kapsamına uygun; telefonunuzdan bile içeriklerinizi güncelleyebileceğiniz kontrol ekranı.'
  },
  {
    step: '03',
    title: 'İçerik & Görsel Yapılandırması',
    desc: 'İlk açılışta ürünlerinizin, fotoğraflarınızın ve metinlerinizin özenle yerleştirildiği hazır teslim.'
  },
  {
    step: '04',
    title: 'Canlıya Alma & Test',
    desc: 'Farklı cihaz ve tarayıcılarda hız, form ve buton kontrolleri tamamlanarak alan adınız altında yayın.'
  },
  {
    step: '05',
    title: 'Teslim Sonrası Kullanım Rehberi',
    desc: 'Panelinizi nasıl kullanacağınızı anlatan sade kullanım anlatımı ve ilk destek süreci.'
  }
];

// 7. BAKIM & GELİŞTİRME OPSİYONLARI (İhtiyaca Göre Devam Hizmeti)
export const MAINTENANCE_OPTIONS = [
  {
    title: 'Teknik Sağlık & Güvenlik',
    desc: 'Altyapının kesintisiz çalışması, SSL sertifika takibi ve periyodik sistem kontrolleri.'
  },
  {
    title: 'İçerik & Küçük İyileştirmeler',
    desc: 'Mevsimsel kampanya bannerları, yeni metin veya görsel güncellemelerinde doğrudan destek.'
  },
  {
    title: 'Genişletme & Yeni Modüller',
    desc: 'İşletmeniz büyüdükçe yeni randevu saatleri, ek dil veya yeni entegrasyonların sonradan eklenmesi.'
  }
];

// 8. ALAN ADI & HOSTING MÜLKİYET REHBERİ
export const DOMAIN_HOSTING_GUIDE = {
  ownership: 'Alan adı (Domain) ve barındırma (Hosting) işletmenizin kendi mülkiyetindedir.',
  independence: 'Ajansa veya üçüncü parti kapalı platformlara hapsolmazsınız; sistem bağımsız altyapı üzerinde teslim edilir.',
  support: 'Mevcut bir alan adınız varsa sorunsuz bağlıyoruz; henüz yoksa markanıza en uygun seçimi yapmanızda rehberlik ediyoruz.'
};

// 4. BİRBİRİNİ DIŞLAYAN (MUTUALLY EXCLUSIVE) GRUPLAR
export const EXCLUSIVE_GROUPS: Record<string, ExclusiveOption[]> = {
  paymentProvider: [
    {
      id: 'payment-none',
      label: 'Online Ödeme İstemiyorum',
      desc: 'Siparişler veya teklifler WhatsApp / telefon üzerinden manuel tamamlanır.',
      group: 'payment-provider'
    },
    {
      id: 'payment-shopier',
      label: 'Shopier Entegrasyonu',
      desc: 'Şirket kurma zorunluluğu olmadan pratik link ile tahsilat (Tek sağlayıcı).',
      group: 'payment-provider'
    },
    {
      id: 'payment-iyzico',
      label: 'iyzico Sanal POS',
      desc: 'Kurumsal sanal POS ve taksitli kart çekim altyapısı (Tek sağlayıcı).',
      group: 'payment-provider'
    },
    {
      id: 'payment-stripe',
      label: 'Stripe Global Ödeme',
      desc: 'Yurtdışı dövizli tahsilat ve uluslararası kart desteği (Tek sağlayıcı).',
      group: 'payment-provider'
    },
    {
      id: 'payment-custom',
      label: 'Özel Banka / Tahsilat API',
      desc: 'İşletmenizin mevcut banka sanal POS veya özel tahsilat entegrasyonu.',
      group: 'payment-provider'
    }
  ],
  mobilePlatform: [
    {
      id: 'mobile-none',
      label: 'Mobil Uygulama İstemiyorum',
      desc: 'Web sitesi tüm telefonlarda mobil uyumlu çalışır.',
      group: 'mobile-platform'
    },
    {
      id: 'mobile-android',
      label: 'Android Native Uygulama',
      desc: 'Google Play Store için bağımsız Flutter native Android uygulaması.',
      group: 'mobile-platform'
    },
    {
      id: 'mobile-ios',
      label: 'iOS Native Uygulama',
      desc: 'Apple App Store için bağımsız Flutter native iPhone uygulaması.',
      group: 'mobile-platform'
    },
    {
      id: 'mobile-both',
      label: 'Android + iOS Uygulama Paketi',
      desc: 'Hem Play Store hem App Store için tam native mobil uygulama paketi.',
      group: 'mobile-platform'
    }
  ],
  bookingModel: [
    {
      id: 'booking-none',
      label: 'Randevu / Rezervasyon Yok',
      desc: 'İşletmeniz randevu usulü çalışmıyorsa bu modülü atlayabilirsiniz.',
      group: 'booking-model'
    },
    {
      id: 'booking-appointment',
      label: 'Kişisel Randevu Takvimi',
      desc: 'Berber, kuaför, klinik ve danışmanlar için personel ve saat seçimi.',
      group: 'booking-model'
    },
    {
      id: 'booking-table',
      label: 'Masa / Mekan Rezervasyonu',
      desc: 'Restoran ve kafeler için kişi sayısı, tarih ve masa tercihi rezervasyonu.',
      group: 'booking-model'
    }
  ]
};

// 5. TÜM MODÜL LİSTESİ (Kategorize)
export const MODULE_ITEMS: ModuleItem[] = [
  // A — Web & İçerik
  { id: 'kurumsal-web', name: 'Kurumsal Web Sitesi', desc: 'İşletmenizi modern ve güvenilir temsil eden ana web arayüzü.', benefit: 'İlk izlenimi güçlendirir.', category: 'web' },
  { id: 'landing-page', name: 'Özel Tanıtım Sayfası (Landing Page)', desc: 'Belirli bir ürün veya kampanya için odaklı tek sayfa.', benefit: 'Reklam dönüşümünü artırır.', category: 'web' },
  { id: 'coklu-dil', name: 'Çoklu Dil Desteği', desc: 'İngilizce, Arapça veya diğer dillerde çift dilli altyapı.', benefit: 'Yabancı müşteriye ulaşır.', category: 'web' },
  { id: 'blog-haber', name: 'Blog & Haber / Duyuru Modülü', desc: 'Sektörel yazılar, duyurular ve kampanya içerikleri.', benefit: 'Google aramalarında öne çıkarır.', category: 'web' },
  { id: 'galeri', name: 'Fotoğraf & Video Vitrini', desc: 'Yüksek çözünürlüklü işler, mekan veya ürün fotoğrafları.', benefit: 'Hizmet kalitenizi somutlaştırır.', category: 'web' },

  // B — Ürün & Ticaret
  { id: 'urun-katalogu', name: 'Dijital Ürün Kataloğu', desc: 'Kategori, fotoğraf, açıklama ve fiyat alanlarıyla zengin vitrin.', benefit: 'Ürünlerinizi düzenli sergiler.', category: 'commerce' },
  { id: 'kategori-filtre', name: 'Gelişmiş Kategori & Filtreleme', desc: 'Ziyaretçilerin aradığı ürüne hızla ve kolayca ulaşması.', benefit: 'Kullanıcı deneyimini hızlandırır.', category: 'commerce', requiresModuleId: 'urun-katalogu' },
  { id: 'sepet', name: 'Alışveriş Sepeti Modülü', desc: 'Birden fazla ürünü tek seferde sipariş verme imkanı.', benefit: 'Sipariş hacmini büyütür.', category: 'commerce', requiresModuleId: 'urun-katalogu' },
  { id: 'siparis-yonetimi', name: 'Gelen Sipariş Yönetimi', desc: 'Panelde sipariş listesi, müşteri bilgisi ve durum takibi.', benefit: 'Operasyonel karışıklığı önler.', category: 'commerce', requiresModuleId: 'sepet' },
  { id: 'kargo-takip', name: 'Kargo & Teslimat Bilgilendirme', desc: 'Soğuk zincir veya anlaşmalı kargo takip süreci.', benefit: 'Müşteri güvenini pekiştirir.', category: 'commerce' },

  // C — İletişim
  { id: 'whatsapp-entegrasyon', name: 'Sipariş & Teklif Köprüsü', desc: 'Ürünün adı ve kodu hazır mesajla belirlenen kanala aktarılır.', benefit: 'Müşteriyi doğrudan iletişime bağlar.', category: 'contact' },
  { id: 'iletisim-formu', name: 'Özel Alanlı İletişim Formu', desc: 'Ziyaretçinin ihtiyacına göre özelleştirilmiş form alanları.', benefit: 'Doğru talep toplar.', category: 'contact' },
  { id: 'eposta-bildirim', name: 'E-posta Bildirimi', desc: 'Her yeni teklifte veya formda e-posta bildirimi.', benefit: 'Hızlı geri dönüş sağlar.', category: 'contact' },
  { id: 'sms-bildirim', name: 'SMS Bilgilendirme Altyapısı', desc: 'Onay ve hatırlatma mesajlarının doğrudan SMS ile gitmesi.', benefit: 'Okunma oranını yükseltir.', category: 'contact' },

  // D — Randevu & Operasyon
  { id: 'online-randevu', name: 'Online Randevu Motoru', desc: 'Müşterinin takvimden boş saati seçerek randevu alması.', benefit: 'Telefon trafiğini hafifletir.', category: 'operations' },
  { id: 'masa-rezervasyon', name: 'Masa Rezervasyon Sistemi', desc: 'Restoran ve kafeler için kişi sayısı ve saat belirleme.', benefit: 'Salon doluluğunu dengeler.', category: 'operations' },
  { id: 'personel-yonetimi', name: 'Personel / Uzman Tercihi', desc: 'Müşterinin dilediği ustayı veya danışmanı seçebilmesi.', benefit: 'Hizmet memnuniyetini artırır.', category: 'operations' },
  { id: 'calisma-saatleri', name: 'Dinamik Çalışma Saatleri Takvimi', desc: 'Bayram, tatil ve özel saatlerin tek tıkla güncellenmesi.', benefit: 'Yanlış randevuları engeller.', category: 'operations' },

  // E — Pazarlama & SEO & Analiz
  { id: 'temel-seo', name: 'Temel Teknik SEO', desc: 'Hızlı sayfa yüklenmesi, meta etiketleri ve mobil indeksleme temeli.', benefit: 'Arama motorlarına doğru tanıtır.', category: 'marketing' },
  { id: 'yerel-seo', name: 'Harita Kaydı & Yerel SEO', desc: 'Bölgenizdeki aramalar ve harita konumu için yapılandırma.', benefit: 'Dükkana fiziksel müşteri çeker.', category: 'marketing' },
  { id: 'gelismis-seo', name: 'Gelişmiş SEO & Yapılandırılmış Veri', desc: 'Schema kodları, zengin snippet ve detaylı içerik optimizasyonu (Sıralama garantisi verilmez, teknik altyapıdır).', benefit: 'Arama görünürlüğünü artırır.', category: 'marketing' },
  { id: 'temel-analitik', name: 'Temel Ziyaret Analitiği', desc: 'Sitenize kaç kişinin girdiğini ve hangi sayfaların gezildiğini izleme altyapısı.', benefit: 'Ziyaretçi trafiğini görmenizi sağlar.', category: 'marketing' },
  { id: 'gelismis-donusum-analitigi', name: 'Gelişmiş Dönüşüm Analizi', desc: 'Hangi butonun, iletişim hattının veya formun kaç kez tıklandığını takip etme.', benefit: 'Dönüşüm sağlayan kanalları netleştirir.', category: 'marketing' },
  { id: 'kampanya-kupon', name: 'İndirim & Kampanya Bannerları', desc: 'Sezonluk veya haftalık indirimlerin öne çıkarılması.', benefit: 'Satış hızını artırır.', category: 'marketing' },

  // F — Yönetim
  { id: 'admin-paneli', name: 'Türkçe Sade Yönetim Paneli', desc: 'Fiyat, ürün ve içerikleri bağımsız yönetme ekranı.', benefit: 'İçerik yönetiminde bağımsızlık sağlar.', category: 'management' },
  { id: 'roller-yetkiler', name: 'Personel Rolleri ve Yetkilendirme', desc: 'Kim hangi menüyü veya bilgiyi görebilir kuralı.', benefit: 'Güvenlik ve iş bölümü sağlar.', category: 'management', requiresModuleId: 'admin-paneli' },
  { id: 'medya-yonetimi', name: 'Medya & Fotoğraf Yükleyici', desc: 'Sitedeki görselleri telefon galerisinden yükleme.', benefit: 'Görsel güncellemeyi hızlandırır.', category: 'management', requiresModuleId: 'admin-paneli' },

  // G — Entegrasyon (Özel Entegrasyonlar)
  { id: 'google-maps', name: 'Etkileşimli Harita', desc: 'Müşterinin tek tıkla navigasyona bağlanabilmesi.', benefit: 'Yol tarifi almayı kolaylaştırır.', category: 'integration' },
  { id: 'instagram-feed', name: 'Sosyal Medya Vitrini', desc: 'Sosyal medya paylaşımlarınızın sitede güncel akması.', benefit: 'Dinamik bir görünüm katar.', category: 'integration' },
  { id: 'crm-erp-entegrasyon', name: 'Özel CRM / ERP / Muhasebe Köprüsü', desc: 'İşletmenizin kullandığı ticari yazılımlarla özel API bağlantısı (Belirli marka garantisi olmadan özel geliştirilir).', benefit: 'Tekrarlayan veri girişini azaltır.', category: 'integration' },

  // H — Mobil
  { id: 'mobil-android', name: 'Android Native Mobil Uygulama', desc: 'Google Play Store’da yer alan bağımsız Flutter uygulaması.', benefit: 'Doğrudan ana ekranda yer alır.', category: 'mobile', exclusiveGroup: 'mobile-platform' },
  { id: 'mobil-ios', name: 'iOS Native Mobil Uygulama', desc: 'Apple App Store’da yer alan bağımsız Flutter uygulaması.', benefit: 'Mobil ekosistemde prestij sunar.', category: 'mobile', exclusiveGroup: 'mobile-platform' },
  { id: 'mobil-push', name: 'Mobil Bildirim Altyapısı', desc: 'Native mobil uygulama kullanıcılarının telefonuna bildirim gönderebilme.', benefit: 'Tekrar etkileşimi destekler.', category: 'mobile' }
];

// 6. CANLI SEKTÖR DEMOLARI (6 Sektör Tam Liste)
export const DEMO_ITEMS: DemoItem[] = [
  {
    id: 'kuyumcu',
    title: 'Karat Kuyumculuk & Atölye',
    sector: 'Kuyumcu & Mücevher',
    category: 'vitrin',
    badge: 'Lüks & Zanaat',
    badgeColor: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
    description: 'Pırlanta ve altın takı vitrini, gramaj hesaplayıcı ve örnek fiyat teklifi akışı.',
    highlights: ['Lüks Vitrin Arayüzü', 'Gramaj & Fiyat Hesaplayıcı', 'Teklif İsteme Akışı'],
    featuresInDemo: ['Ürün vitrini', 'Gramaj kaydırıcısı', 'Örnek kur tablosu', 'Kanal seçici'],
    route: '/demolar/kuyumcu',
    icon: 'gem'
  },
  {
    id: 'yoresel-urunler',
    title: 'Yöre Sofrası Doğal Ürünler',
    sector: 'Yöresel & Doğal Gıda',
    category: 'ticaret',
    badge: 'Doğal Şarküteri',
    badgeColor: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
    description: 'Yöresel gıdalar için gramaj/ebat seçimi, düzenli gönderim seçeneği ve sipariş akışı.',
    highlights: ['Gramaj/Ebat Seçimi', 'Düzenli Gönderim Seçeneği', 'Kanal Seçici'],
    featuresInDemo: ['Gramaj/ebat seçici', 'Tek seferlik/düzenli sipariş', 'Sepet özeti', 'Örnek yönetim paneli'],
    route: '/demolar/yoresel-urunler',
    icon: 'shopping-bag'
  },
  {
    id: 'berber',
    title: 'Zirve Erkek Kuaförü',
    sector: 'Berber & Kuaför',
    category: 'randevu',
    badge: 'Bakım & Hizmet',
    badgeColor: 'border-sky-400/30 bg-sky-500/10 text-sky-300',
    description: 'Saç & sakal bakımı, usta seçimi, gün ve saat dilimiyle online randevu motoru.',
    highlights: ['Hizmet Seçimi', 'Personel Durumu', 'Kanal Seçici & Takvim'],
    featuresInDemo: ['Hizmet ve ek hizmet seçimi', 'Personel ve saat dilimi', 'Kapora güvencesi (İsteğe bağlı)', 'İşletme paneli entegrasyonu'],
    route: '/demolar/berber',
    icon: 'scissors'
  },
  {
    id: 'restoran',
    title: 'Kıyı Bistro & Mutfak',
    sector: 'Restoran & Gastronomi',
    category: 'randevu',
    badge: 'Akdeniz Mutfağı',
    badgeColor: 'border-rose-400/30 bg-rose-500/10 text-rose-300',
    description: 'Etkileşimli salon planı, masa ve kişi sayısı seçimi, isteğe bağlı kuver kaporası.',
    highlights: ['SVG Salon Planı', 'Masa Rezervasyonu', 'Ön Sipariş Seçeneği'],
    featuresInDemo: ['SVG salon planı (Bahçe/Teras/İç Salon)', 'Ön sipariş seçimi', 'Masa durumu', 'İşletme paneli'],
    route: '/demolar/restoran',
    icon: 'utensils'
  },
  {
    id: 'emlak',
    title: 'Çınar Gayrimenkul & Danışmanlık',
    sector: 'Emlak & Yatırım',
    category: 'kurumsal',
    badge: 'Portföy & İlan',
    badgeColor: 'border-indigo-400/30 bg-indigo-500/10 text-indigo-300',
    description: 'Filtrelenebilir portföy, konut kredisi taksit hesaplayıcı ve yer gösterme talebi.',
    highlights: ['İlan Filtreleme', 'Kredi Taksit Hesaplayıcı', 'Yer Gösterme Talebi'],
    featuresInDemo: ['Filtrelenebilir portföy', 'PMT kredi taksit hesaplayıcı', 'Yer gösterme talebi', 'İşletme paneli'],
    route: '/demolar/emlak',
    icon: 'building'
  },
  {
    id: 'guzellik-merkezi',
    title: 'İnci Güzellik & Bakım Salonu',
    sector: 'Güzellik & Estetik',
    category: 'randevu',
    badge: 'Bakım & Spa',
    badgeColor: 'border-fuchsia-400/30 bg-fuchsia-500/10 text-fuchsia-300',
    description: 'Bakım seansları, uzman seçimi, seans paketi takibi ve kapora seçeneği.',
    highlights: ['Seans Paketi Seçimi', 'Uzman Seçimi', 'İşletme Paneli Seans Takibi'],
    featuresInDemo: ['Seans ve paket seçimi', 'Kapora veya sağlayıcı ödeme', 'Genel hizmet şartları', 'İşletme paneli'],
    route: '/demolar/guzellik-merkezi',
    icon: 'sparkles'
  }
];

// 7. BÜYÜYEBİLİR PROJE MERDİVENİ (Visual Growth Ladder)
export interface GrowthStep {
  step: string;
  name: string;
  badge: string;
  desc: string;
  capability: string;
  icon: string;
}

export const GROWTH_LADDER_STEPS: GrowthStep[] = [
  { step: '01', name: 'Web', badge: 'Kurumsal Vitrin', desc: 'Arama motorlarında ve sosyal medyada güven veren, hızlı ve mobil öncelikli prestijli web sitesi.', capability: 'Kurumsal Görünüm & Harita', icon: 'layout' },
  { step: '02', name: 'Catalog', badge: 'Ürün & Portföy', desc: 'Ürünlerinizi kategorilerle sergileyin; fiyat ve stokları telefonunuzdan kendiniz güncelleyin.', capability: 'Dinamik Ürün Yönetimi', icon: 'package' },
  { step: '03', name: 'Randevu', badge: 'Online Rezervasyon', desc: 'Telefon trafiğini azaltın; müşteriniz uygun saati ve uzmanı seçerek kolayca randevu alsın.', capability: 'Online Takvim Motoru', icon: 'calendar' },
  { step: '04', name: 'Sipariş', badge: 'Sepet & Talep Toplama', desc: 'Çoklu ürün seçimi ve doğrudan belirlediğiniz kanala veya panele iletilen organize sipariş akışı.', capability: 'Sepet & Sipariş Akışı', icon: 'shopping-bag' },
  { step: '05', name: 'Payment', badge: 'Tek Sağlayıcı Ödeme', desc: 'Anlaşmalı ödeme kuruluşu altyapısıyla sepette veya randevuda kapora/ödeme tahsilatı.', capability: 'Güvenli Sanal POS', icon: 'credit-card' },
  { step: '06', name: 'Mobile', badge: 'Native iOS & Android', desc: 'Web sitesinden bağımsız, Play Store ve App Store mağazalarında yayınlanan Flutter uygulaması.', capability: 'Push Bildirim & Mağaza', icon: 'smartphone' },
  { step: '07', name: 'Custom System', badge: 'Özel Mimari & Dashboard', desc: 'Şubeler, muhasebe/ERP bağlantısı, bayi portali ve işletmenize has süreç yapılandırmaları.', capability: 'Uçtan Uca Dijital Operasyon', icon: 'zap' }
];

// 8. PROJEYE BAŞLAMADAN ÖNCE MÜŞTERİDEN GEREKENLER (#proje-hazirligi)
export interface PrepItem {
  id: string;
  title: string;
  desc: string;
  status: 'essential' | 'flexible';
  icon: string;
}

export const PROJECT_PREPARATION_ITEMS: PrepItem[] = [
  { id: 'logo', title: 'Logo & Kurumsal Kimlik', desc: 'Varsa vektörel veya yüksek çözünürlüklü logonuz; henüz yoksa sade tipografik logo ile başlanabilir.', status: 'flexible', icon: 'sparkles' },
  { id: 'business-info', title: 'İşletme Bilgileri & Hikaye', desc: 'Faaliyet alanınız, kuruluş hikayeniz, çalışma prensipleriniz ve sunduğunuz temel değer.', status: 'essential', icon: 'building' },
  { id: 'services-products', title: 'Hizmet & Ürün Bilgileri', desc: 'Sunduğunuz hizmetlerin kapsamı veya sergilenecek ürünlerin isimleri, özellikleri ve fiyatları.', status: 'essential', icon: 'package' },
  { id: 'photos', title: 'Fotoğraflar & Mekan Görselleri', desc: 'Mekanınız, ürünleriniz veya ekibinizin fotoğrafları. Hazır değilse görsel seçiminde birlikte planlama yapılır.', status: 'flexible', icon: 'layout' },
  { id: 'contact', title: 'İletişim & Çalışma Saatleri', desc: 'Telefon, resmi WhatsApp hattı, açık adres, Google Harita konumu ve haftalık çalışma saatleri.', status: 'essential', icon: 'map-pin' },
  { id: 'social', title: 'Sosyal Medya Hesapları', desc: 'Aktif olarak kullandığınız Instagram, Facebook, LinkedIn veya diğer profil bağlantıları.', status: 'flexible', icon: 'external-link' },
  { id: 'domain', title: 'Varsa Mevcut Web Sitesi / Domain', desc: 'Önceden aldığınız bir alan adı veya eski siteniz varsa aktarım planlanır; yoksa seçim rehberliği sağlanır.', status: 'flexible', icon: 'layout' }
];

// 9. 7 ADIMLI EDITORIAL PROJE SÜRECİ
export interface WorkflowStep7 {
  num: string;
  title: string;
  subtitle: string;
  desc: string;
  highlight: string;
}

export const PROJECT_WORKFLOW_7_STEPS: WorkflowStep7[] = [
  { num: '01', title: 'İhtiyacı Anlıyoruz', subtitle: 'İşletme Analizi', desc: 'Sektörünüzü, hedef kitlenizi ve çalışma şeklinizi dinliyoruz. Hangi özelliklerin gerekli, hangilerinin gereksiz olduğunu netleştiririz.', highlight: 'Doğru Teşhis' },
  { num: '02', title: 'Kapsamı Planlıyoruz', subtitle: 'Şeffaf Çerçeve', desc: 'Hangi modüllerin pakete dahil olduğunu, nelerin sonradan eklenebileceğini belirleyip net bir proje çerçevesi çıkarıyoruz.', highlight: 'Sıfır Belirsizlik' },
  { num: '03', title: 'Deneyimi Tasarlıyoruz', subtitle: 'Özgün UI/UX', desc: 'Markanıza yakışan, mobil öncelikli, modern ve akıcı arayüz dilini kurguluyoruz. Tasarım şablon değil, işletmenize özeldir.', highlight: 'Mobil Öncelikli Tasarım' },
  { num: '04', title: 'Geliştiriyoruz', subtitle: 'Temiz & Hızlı Kod', desc: 'Web sitenizi, dinamik kataloğunuzu, randevu motorunuzu ve Türkçe sade yönetim panelinizi eksiksiz kodluyoruz.', highlight: 'Yüksek Performans' },
  { num: '05', title: 'Test Ediyoruz', subtitle: 'Kalite Kontrol', desc: 'Farklı telefon, tablet ve masaüstü tarayıcılarda hız, form, buton ve kullanıcı akışlarını titizlikle test ediyoruz.', highlight: 'Test Edilmiş Akış' },
  { num: '06', title: 'Yayına Hazırlıyoruz', subtitle: 'Canlıya Geçiş', desc: 'Alan adı yönlendirmeleri, SSL güvenlik sertifikası ve temel Google indeksleme hazırlıklarını tamamlıyoruz.', highlight: 'Anahtar Teslim Yayın' },
  { num: '07', title: 'Teslim Ediyoruz', subtitle: 'Kullanım & Güvence', desc: 'Sistemi size çalışır vaziyette teslim ediyoruz; panelin kullanımını sade şekilde anlatıyor, teknik destekle yanınızda kalıyoruz.', highlight: 'Güvenilir Ortaklık' }
];

// 10. TESLİM SONRASI İLİŞKİ VE DESTEK
export const POST_DELIVERY_RELATIONSHIP = [
  { title: 'Yönetim Paneli Kullanımı', desc: 'Fiyatlarınızı, metinlerinizi ve fotoğraflarınızı telefonunuzdan nasıl güncelleyeceğinizi sade bir anlatımla aktarıyoruz.', icon: 'smartphone' },
  { title: 'Teknik Teslim & Mülkiyet', desc: 'Alan adı ve barındırma ortamı işletmenizin mülkiyetinde teslim edilir; ajansa bağımlı kalmazsınız.', icon: 'shield-check' },
  { title: 'Yeni Geliştirmeler & Talepler', desc: 'Yeni kampanya sayfaları, mevsimlik duyurular veya ek tasarım ihtiyaçlarınızda doğrudan iletişimde kalırız.', icon: 'sparkles' },
  { title: 'Bakım & Destek Seçeneği', desc: 'Sistemin teknik sağlığı, güvenlik güncellemeleri ve SSL takibi için isteğe bağlı devam desteği sunarız.', icon: 'shield' },
  { title: 'Yeni Modüller ile Büyütme', desc: 'İşletmeniz büyüdükçe kataloğunuza online ödeme, randevu motoru veya mobil uygulama ekleyebilirsiniz.', icon: 'zap' }
];

// 11. MÜŞTERİ İÇİN KARAR REHBERİ (İhtiyaca Göre Eşleştirme)
export const DECISION_GUIDE_ITEMS = [
  {
    targetNeed: 'Kurumsal bir ilk adım ve Google aramalarında profesyonel görünmek istiyorsanız',
    matchPackage: 'Dijital Vitrin',
    packageId: 'vitrin',
    summary: 'İşletme bilgileriniz, hizmetleriniz, galeri ve WhatsApp iletişim hattı tam hazır teslim edilir.',
    tag: 'Başlangıç & Güven'
  },
  {
    targetNeed: 'Ürünlerinizi düzenli sergilemek ve fiyat/stokları telefonunuzdan kendiniz yönetmek istiyorsanız',
    matchPackage: 'Katalog & Yönetim',
    packageId: 'katalog',
    summary: 'Kategorili dinamik vitrin, ürün detayları ve seçtiğiniz kanalla (Form, WhatsApp veya telefon) doğrudan sipariş köprüsü içerir.',
    tag: 'Zengin Vitrin & Satış'
  },
  {
    targetNeed: 'Randevu trafiğiniz, stilist/uzman seçimleriniz veya masa rezervasyonlarınız yoğunsa',
    matchPackage: 'İşletme Araçları',
    packageId: 'isletme',
    summary: '7/24 online randevu motoru, çalışma takvimi ve operasyonel yönetim paneli sunar.',
    tag: 'Operasyon & Takvim'
  },
  {
    targetNeed: 'Standart hazır kalıplar yetmiyorsa, özel iş akışlarınız, şubeleriniz veya API ihtiyacınız varsa',
    matchPackage: 'Özel Sistem',
    packageId: 'ozel',
    summary: 'Sıfırdan işletmenizin ihtiyaçlarına göre tasarlanan bağımsız gösterge paneli ve altyapı.',
    tag: 'Özel Mimari & Esneklik'
  }
];

// 12. RESPONSIVE WEB VS NATIVE MOBIL KARŞILAŞTIRMASI
export const RESPONSIVE_VS_NATIVE = {
  message: 'Mobil uyumlu web sitesi ile native mobil uygulama aynı şey değildir.',
  note: 'Native mobil uygulama hiçbir web paketine doğrudan dahil edilmez; işletmenin ihtiyacına göre bağımsız bir proje olarak geliştirilir.',
  web: {
    title: 'RESPONSIVE WEB SİTESİ',
    badge: 'Tüm Paketlerde Standart',
    items: [
      'Tarayıcı üzerinden çalışır (Safari, Chrome vb.)',
      'Telefon, tablet, dizüstü ve masaüstünde tam uyumlu açılır',
      'Kullanıcının marketten uygulama indirmesi gerekmez',
      'Google aramalarında doğrudan görünür ve indekslenir',
      'Güncellemeler tarayıcı yenilendiğinde ziyaretçilere yansır'
    ]
  },
  native: {
    title: 'NATIVE MOBİL UYGULAMA (FLUTTER)',
    badge: 'Bağımsız Geliştirme Projesi',
    items: [
      'Google Play Store ve Apple App Store mağazalarında yayınlanır',
      'Müşterinin telefonunun ana ekranında doğrudan simge olarak yer alır',
      'Kullanıcıya telefon üzerinden mobil bildirim gönderme imkanı',
      'Kamera, konum ve cihaz donanımlarıyla derin entegrasyon',
      'Ayrı mağaza onay süreçleri ve mağaza geliştirici hesabı gerektirir'
    ]
  }
};

// 13. ÖDEME MİMARİSİ VE TEK SAĞLAYICI İLKESİ
export const PAYMENT_ARCHITECTURE_INFO = {
  rule: 'Tek Sağlayıcı İlkesi',
  description: 'Online ödeme altyapısı tercih edildiğinde tek bir sağlayıcı (Shopier, iyzico, Stripe veya Özel Sanal POS) sisteme entegre edilir. Aynı anda iki farklı ödeme kanalı karmaşa yaratmaması için bağlanmaz.',
  flow: [
    { title: 'Katalog', status: 'Dahil / Hazır', desc: 'Ürünlerin kategorilerle listelenmesi' },
    { title: 'Sepet', status: 'Eklenebilir', desc: 'Birden fazla ürünün seçilmesi' },
    { title: 'Sipariş', status: 'Eklenebilir', desc: 'Müşteri adres ve iletişim bilgileri' },
    { title: 'Ödeme', status: '1 Sağlayıcı Seçimi', desc: 'Seçilen tek geçit ile güvenli tahsilat' }
  ]
};

// 14. MODÜL VE ENTEGRASYON BAĞIMLILIKLARI AÇIKLAMASI
export const DEPENDENCY_EXPLANATIONS = [
  { feature: 'Online Ödeme', requires: 'Ürün Kataloğu veya Sipariş/Kapora Akışı', note: 'Online ödeme akışı için sipariş veya ödeme senaryosunun ayrıca planlanması gerekebilir.' },
  { feature: 'Kargo & Teslimat Takibi', requires: 'Gelen Sipariş Yönetimi', note: 'Kargo bilgilendirmesi yapabilmek için sipariş ve müşteri adres toplama modülü gereklidir.' },
  { feature: 'Personel Takvimi', requires: 'Online Randevu Sistemi', note: 'Çalışan bazlı müsaitlik için randevu motorunun aktif olması gerekir.' },
  { feature: 'Mobil Push Bildirim', requires: 'Native Mobil Uygulama', note: 'Anlık telefon bildirimi göndermek için kullanıcının telefonuna yüklü bir mobil uygulama bulunmalıdır.' }
];

// 15. MERKEZİ VERİ MODELİNDE GELECEK SEKTÖRLER
export const FUTURE_BUSINESS_SECTORS = [
  { id: 'otomotiv', name: 'Otomotiv & Servis / Ekspertiz', icon: 'car', defaultPkg: 'isletme' },
  { id: 'otel', name: 'Otel & Butik Pansiyon', icon: 'building', defaultPkg: 'isletme' },
  { id: 'klinik', name: 'Klinik & Özel Muayenehane', icon: 'stethoscope', defaultPkg: 'isletme' },
  { id: 'spor', name: 'Spor Salonu & Kişisel Antrenör', icon: 'activity', defaultPkg: 'isletme' },
  { id: 'butik', name: 'Butik Giyim & Moda Tasarım', icon: 'shopping-bag', defaultPkg: 'katalog' },
  { id: 'fotograf', name: 'Fotoğrafçı & Prodüksiyon Stüdyosu', icon: 'camera', defaultPkg: 'vitrin' },
  { id: 'mobilya', name: 'Mobilya & Dekorasyon Atölyesi', icon: 'home', defaultPkg: 'katalog' },
  { id: 'egitim', name: 'Eğitim & Kurs / Akademi', icon: 'graduation-cap', defaultPkg: 'isletme' },
  { id: 'mimarlik', name: 'Mimarlık & İç Tasarım Ofisi', icon: 'ruler', defaultPkg: 'vitrin' }
];

// 16. WIZARD İHTİYAÇ VE KARAR SORULARI
export const WIZARD_NEEDS_QUESTIONS = {
  hasWebsite: {
    question: 'Şu anda aktif bir web siteniz var mı?',
    options: [
      { id: 'no', label: 'Hayır, yeni başlıyorum', desc: 'Sıfırdan modern bir başlangıç yapılacak.' },
      { id: 'yes', label: 'Evet, yenilemek istiyorum', desc: 'Mevcut sitem yetersiz kalıyor, modernize edilecek.' }
    ]
  },
  primaryGoal: {
    question: 'Birincil dijital hedefiniz nedir?',
    options: [
      { id: 'gorunurluk', label: 'Dijital Görünürlük', desc: 'Google ve haritalarda profesyonel durmak' },
      { id: 'talep', label: 'Daha Fazla Müşteri Talebi', desc: 'Telefon ve WhatsApp üzerinden talep toplamak' },
      { id: 'sergileme', label: 'Ürün & Hizmet Sergileme', desc: 'Kategorili zengin dijital vitrin oluşturmak' },
      { id: 'randevu', label: 'Randevu & Rezervasyon', desc: '7/24 online takvimle randevu almak' },
      { id: 'satis', label: 'Online Sipariş / Satış', desc: 'Sepet veya ödeme ile satış gerçekleştirmek' },
      { id: 'operasyon', label: 'Operasyon Yönetimi', desc: 'Şubeli, çok personelli süreçleri dijitalleştirmek' }
    ]
  },
  contactPreference: {
    question: 'Size nasıl ulaşmamızı tercih edersiniz?',
    options: [
      { id: 'whatsapp', label: 'WhatsApp', desc: 'Hızlı mesajlaşma ve dosya paylaşımı' },
      { id: 'telefon', label: 'Telefon Görüşmesi', desc: 'Doğrudan sesli görüşme ile planlama' },
      { id: 'eposta', label: 'E-posta', desc: 'Yazılı kapsam ve detaylı doküman gönderimi' }
    ]
  }
};
