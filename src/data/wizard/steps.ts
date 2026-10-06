/**
 * SENİN MARKAN — TEKLİF SİHİRBAZI ADIM VE SEÇENEK TANIMLARI
 * Sıfır sahte veri, tüm sorularda tutarlı "Emin değilim" desteği.
 */

export interface WizardOption {
  value: string;
  label: string;
  desc?: string;
  tip?: string;
  icon?: string;
  color?: string;
  glow?: string;
  badge?: string;
}

export interface WizardStepMeta {
  step: number;
  phase: number;
  phaseLabel: string;
  title: string;
  subtitle: string;
  isMulti: boolean;
  options: WizardOption[];
  uncertainOption?: WizardOption;
}

export const SECTOR_OPTIONS: WizardOption[] = [
  {
    value: 'kuyumcu',
    label: 'Kuyumcu & Mücevher',
    desc: 'Katalog + Canlı Kur & Fiyat Teklifi',
    icon: 'gem',
    color: '#F59E0B',
    glow: 'rgba(245, 158, 11, 0.25)',
    badge: 'Vitrin & Kur'
  },
  {
    value: 'berber',
    label: 'Berber & Erkek Kuaförü',
    desc: 'Online Randevu + Personel & Hizmetler',
    icon: 'scissors',
    color: '#3B82F6',
    glow: 'rgba(59, 130, 246, 0.25)',
    badge: 'Randevu & Hizmet'
  },
  {
    value: 'restoran',
    label: 'Restoran & Kafe',
    desc: 'Masa QR Menü + Hızlı Sipariş Akışı',
    icon: 'coffee',
    color: '#F97316',
    glow: 'rgba(249, 115, 22, 0.25)',
    badge: 'QR Menü & Sipariş'
  },
  {
    value: 'guzellik',
    label: 'Güzellik Merkezi & Bakım',
    desc: 'Seans Paketleri + Uzman Randevusu',
    icon: 'sparkles',
    color: '#EC4899',
    glow: 'rgba(236, 72, 153, 0.25)',
    badge: 'Seans & Bakım'
  },
  {
    value: 'emlak',
    label: 'Emlak & Gayrimenkul',
    desc: 'İlan Portföyü + Filtreleme & Danışman Kartı',
    icon: 'home',
    color: '#8B5CF6',
    glow: 'rgba(139, 92, 246, 0.25)',
    badge: 'Portföy & İlan'
  },
  {
    value: 'yoresel',
    label: 'Yöresel & Gurme Gıda',
    desc: 'Online Katalog + Koli / Gramaj Siparişi',
    icon: 'shopping-bag',
    color: '#10B981',
    glow: 'rgba(16, 185, 129, 0.25)',
    badge: 'Katalog & Sipariş'
  },
  {
    value: 'saglik',
    label: 'Sağlık & Danışmanlık',
    desc: 'Hizmet Tanıtımı + Ön Talep & İletişim',
    icon: 'shield-check',
    color: '#06B6D4',
    glow: 'rgba(6, 182, 212, 0.25)',
    badge: 'Danışma & Talep'
  },
  {
    value: 'diger',
    label: 'Diğer / Özel İşletme',
    desc: 'Özel İhtiyaca Uygun Esnek Mimari',
    icon: 'settings',
    color: '#94A3B8',
    glow: 'rgba(148, 163, 184, 0.25)',
    badge: 'Özel Mimari'
  }
];

export const EXISTING_SITE_OPTIONS: WizardOption[] = [
  {
    value: 'no',
    label: 'Hayır, hiç web sitemiz yok (Sıfırdan kurulum)',
    desc: 'Alan adı, sunucu ve modern web vitrininiz sıfırdan oluşturulur.',
    icon: 'sparkles'
  },
  {
    value: 'renewal',
    label: 'Var, yenilemek ve modernleştirmek istiyoruz',
    desc: 'Mevcut içeriğiniz taşınır, mobil uyumlu ve modern tasarıma kavuşturulur.',
    icon: 'refresh-cw'
  },
  {
    value: 'uncertain',
    label: 'Emin değilim / Henüz karar vermedim',
    desc: 'Mevcut durumunuzu analiz edip en mantıklı çözümü belirleriz.',
    icon: 'help-circle'
  }
];

export const ACTION_OPTIONS: WizardOption[] = [
  { value: 'info', label: 'Bizi kolayca bulsun, güven duysun ve adres/iletişim alsın', icon: 'map-pin' },
  { value: 'catalog', label: 'Ürün ve hizmet kataloğumuzu detaylıca incelesin', icon: 'shopping-bag' },
  { value: 'booking', label: 'Online randevu veya masa rezervasyonu oluştursun', icon: 'calendar' },
  { value: 'order', label: 'Sipariş versin (Masadan / Paket / Gel-Al / Adrese Gönderim)', icon: 'package' },
  { value: 'payment', label: 'Online ödeme / kapora gönderebilsin', icon: 'credit-card' },
  { value: 'uncertain', label: 'Emin değilim / Henüz karar vermedim', icon: 'help-circle' }
];

export const CHANNEL_OPTIONS: WizardOption[] = [
  { value: 'form-email', label: 'E-posta bildirimi (Talep & teklif formu)', tip: 'Gelen kutunuza detaylı müşteri talebi olarak düşer.', icon: 'mail' },
  { value: 'whatsapp', label: 'WhatsApp yönlendirmesi', tip: 'Müşteri tek tıkla hazır talep metniyle WhatsApp sohbetinize geçer.', icon: 'whatsapp' },
  { value: 'phone', label: 'Doğrudan telefon araması', tip: 'Mobil cihazlarda tek dokunuşla işletme numaranızı aratır.', icon: 'phone' },
  { value: 'panel', label: 'Türkçe yönetim panelinde sipariş/randevu takibi', tip: 'Panelden gelen tüm talepleri listeler ve durum güncellersiniz.', icon: 'layout' },
  { value: 'uncertain', label: 'Emin değilim / Henüz karar vermedim', icon: 'help-circle' }
];

export const PAYMENT_OPTIONS: WizardOption[] = [
  { value: 'none', label: 'Ödeme almayacağım (Yalnızca bilgi & talep alma)', icon: 'x' },
  { value: 'doorstep', label: 'Kapıda ödeme (Nakit veya POS)', icon: 'package' },
  { value: 'transfer', label: 'Havale / EFT bilgisi paylaşımı', icon: 'building' },
  { value: 'instore', label: 'Mağazada / kasada ödeme', icon: 'shopping-bag' },
  { value: 'deposit', label: 'Randevu veya sipariş öncesi kapora', icon: 'shield-check' },
  { value: 'online', label: 'Online ödeme altyapısı (Kredi kartı / Tek sağlayıcı)', icon: 'credit-card' },
  { value: 'uncertain', label: 'Emin değilim / Henüz karar vermedim', icon: 'help-circle' }
];

export const CMS_OPTIONS: WizardOption[] = [
  { value: 'text-photo', label: 'Metin, fotoğraf ve duyuruları güncellemek istiyorum', icon: 'settings' },
  { value: 'product', label: 'Ürün, menü, fiyat ve stok bilgilerini düzenlemek istiyorum', icon: 'shopping-bag' },
  { value: 'booking-mgmt', label: 'Randevu ve rezervasyon takvimini kontrol etmek istiyorum', icon: 'calendar' },
  { value: 'no', label: 'Hayır, içerik güncellemelerini de ekibiniz üstlensin', icon: 'x' },
  { value: 'uncertain', label: 'Emin değilim / Henüz karar vermedim', icon: 'help-circle' }
];

export const MOBILE_OPTIONS: WizardOption[] = [
  {
    value: 'web',
    label: 'Responsive Web (Standart)',
    desc: 'Telefon & Tablet Tam Uyum. Tarayıcıda akıcı çalışır; indirme gerekmez.',
    icon: 'globe',
    badge: 'Standart'
  },
  {
    value: 'pwa',
    label: 'PWA (Ana Ekran Web Uygulaması)',
    desc: 'Ana ekrana tek tıkla simge ekleme; mağaza hesabı veya onay süreci gerekmez.',
    icon: 'smartphone',
    badge: 'İsteğe Bağlı'
  },
  {
    value: 'flutter',
    label: 'Native Mobil (Ayrı Proje)',
    desc: 'App Store & Google Play mağaza yayını; ayrı geliştirici hesabı ve bütçe gerektirir.',
    icon: 'building',
    badge: 'Ayrı Proje'
  },
  {
    value: 'uncertain',
    label: 'Emin değilim / Henüz karar vermedim',
    desc: 'İşletmenizin ölçeğine ve bütçesine göre en mantıklı mobil yolu birlikte belirleyelim.',
    icon: 'help-circle'
  }
];

export const EXTRAS_OPTIONS: WizardOption[] = [
  { value: 'multilang', label: 'Çoklu dil desteği (TR / EN / vb.)', icon: 'globe' },
  { value: 'blog', label: 'Blog, duyuru ve haberler sayfası', icon: 'layout' },
  { value: 'map-seo', label: 'Harita kaydı ve yerel Google SEO optimizasyonu', icon: 'map-pin' },
  { value: 'analytics', label: 'Ziyaretçi analitiği ve raporlama', icon: 'activity' },
  { value: 'sms', label: 'SMS bildirimi (İsteğe bağlı, sağlayıcı ücretleri hariç)', icon: 'phone' },
  { value: 'crm', label: 'Özel entegrasyon (CRM / muhasebe / harici API)', icon: 'settings' },
  { value: 'none', label: 'Şimdilik başka bir eklemeye gerek yok', icon: 'check' },
  { value: 'uncertain', label: 'Emin değilim / Henüz karar vermedim', icon: 'help-circle' }
];

export const WIZARD_ALLOWED = {
  sector: ['kuyumcu', 'berber', 'restoran', 'guzellik', 'yoresel', 'emlak', 'saglik', 'diger', 'uncertain'],
  existing: ['no', 'renewal', 'uncertain'],
  actions: ['info', 'catalog', 'booking', 'order', 'payment', 'uncertain'],
  channels: ['form-email', 'whatsapp', 'phone', 'panel', 'uncertain'],
  payment: ['none', 'doorstep', 'transfer', 'instore', 'deposit', 'online', 'uncertain'],
  cms: ['text-photo', 'product', 'booking-mgmt', 'no', 'uncertain'],
  mobile: ['web', 'pwa', 'flutter', 'uncertain'],
  extras: ['multilang', 'blog', 'map-seo', 'analytics', 'sms', 'crm', 'none', 'uncertain'],
};
