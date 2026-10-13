/**
 * SENİN MARKAN — TEKLİF SİHİRBAZI PAKET ÖNERİ MOTORU
 * Saf ve yan etkisiz (pure) kural tabanlı öneri motoru.
 *
 * Temel İlke: "Kapsam, fiyat ve takvim ücretsiz ön analizin ardından netleşir."
 * Sıfır sahte süre/fiyat vaadi, sıfır PII.
 */

export type PackageSlug = 'vitrin' | 'katalog' | 'isletme' | 'ozel';

export interface WizardSelections {
  sector?: string;
  existing?: string;
  actions: string[];
  channels: string[];
  payment: string[];
  cms: string[];
  mobile?: string;
  extras: string[];
}

export interface PackageRecommendation {
  slug: PackageSlug;
  name: string;
  badge: string;
  isPreliminary: boolean;
  rationale: string;
  highlights: string[];
  disclaimer: string;
}

const DISCLAIMER_TEXT = 'Kapsam, fiyat ve takvim ücretsiz ön analizin ardından netleşir.';

/**
 * Kullanıcının seçimlerine göre en uygun başlangıç paketini önerir.
 */
export function recommendPackage(selections: WizardSelections): PackageRecommendation {
  const actions = selections.actions || [];
  const extras = selections.extras || [];
  const cms = selections.cms || [];
  const mobile = selections.mobile || 'web';

  // 1. Durum: Hiç aksiyon seçilmemiş veya sadece "Emin değilim" denilmişse
  const isUncertainOrEmpty =
    actions.length === 0 ||
    (actions.length === 1 && actions[0] === 'uncertain');

  if (isUncertainOrEmpty) {
    return {
      slug: 'vitrin',
      name: 'Ön analizde netleşir',
      badge: 'Ön Analiz',
      isPreliminary: true,
      rationale: 'İhtiyaçlarınız ücretsiz ön analiz aşamasında incelenerek işletmenize en uygun mimari belirlenir.',
      highlights: [
        'Ücretsiz gereksinim ve sektör analizi',
        'İşletmeye özel şeffaf çalışma planı',
        'Yalın ve ölçeklenebilir teknoloji seçimi'
      ],
      disclaimer: DISCLAIMER_TEXT
    };
  }

  // 2. Durum: Özel Proje / Harici Entegrasyon / Native Mobil
  const needsCustom =
    mobile === 'flutter' ||
    extras.includes('crm') ||
    selections.sector === 'diger';

  if (needsCustom) {
    const highlights: string[] = [];
    if (mobile === 'flutter') {
      highlights.push('iOS ve Android native mağaza yayını');
    }
    if (extras.includes('crm')) {
      highlights.push('Harici CRM / muhasebe / API entegrasyonu');
    }
    highlights.push('Özel veritabanı ve iş akışı kurgusu');

    return {
      slug: 'ozel',
      name: 'Özel Çözüm & Mimari',
      badge: 'Özel Kapsam',
      isPreliminary: false,
      rationale: mobile === 'flutter'
        ? 'Native mobil mağaza yayını ayrı proje ve geliştirici altyapısı gerektirdiğinden özel mimari planlanır.'
        : 'Harici kurumsal entegrasyon veya özel sektör gereksinimleriniz için esnek mimari planlaması önerilir.',
      highlights,
      disclaimer: DISCLAIMER_TEXT
    };
  }

  // 3. Durum: Randevu & Rezervasyon İşletme Araçları
  const needsBooking =
    actions.includes('booking') ||
    cms.includes('booking-mgmt');

  if (needsBooking) {
    const highlights = [
      'Online randevu / masa rezervasyonu akışı',
      'Personel ve seans/masa takvim yönetimi',
      'Müşteri onay ve hatırlatma bildirimleri'
    ];
    if (selections.payment.includes('deposit')) {
      highlights.push('Randevu öncesi kapora tahsilat desteği');
    }

    return {
      slug: 'isletme',
      name: 'İşletme Araçları',
      badge: 'Randevu & Hizmet',
      isPreliminary: false,
      rationale: 'Online randevu/rezervasyon ve operasyonel takvim kontrolü için İşletme Araçları paketi tam uyum sağlar.',
      highlights,
      disclaimer: DISCLAIMER_TEXT
    };
  }

  // 4. Durum: Katalog & Ürün Siparişi
  const needsCatalog =
    actions.includes('catalog') ||
    actions.includes('order') ||
    cms.includes('product');

  if (needsCatalog) {
    const highlights = [
      'Kategori ve ürün/menü sergileme vitrini',
      'Doğrudan sipariş veya WhatsApp / telefon sepet yönlendirmesi',
      'Fiyat ve stok düzenleme kontrolü'
    ];
    if (selections.payment.includes('doorstep') || selections.payment.includes('online')) {
      highlights.push('Esnek ödeme / kapıda tahsilat seçenekleri');
    }

    return {
      slug: 'katalog',
      name: 'Katalog & Yönetim',
      badge: 'Katalog & Sipariş',
      isPreliminary: false,
      rationale: 'Ürün/menü listeleme, katalog gezintisi ve sipariş akışı için Katalog & Yönetim paketi uygundur.',
      highlights,
      disclaimer: DISCLAIMER_TEXT
    };
  }

  // 5. Durum: Standart Dijital Vitrin
  return {
    slug: 'vitrin',
    name: 'Dijital Vitrin',
    badge: 'Kurumsal Vitrin',
    isPreliminary: false,
    rationale: 'İşletmenizi tanıtan, adres ve iletişim kanallarınızı hızla ulaştıran modern bir kurumsal vitrin yeterlidir.',
    highlights: [
      'Modern, mobil uyumlu ve yüksek hızlı tek/çok sayfa vitrin',
      'Harita, telefon ve iletişim kanalları entegrasyonu',
      'Arama motoru ve yerel görünürlük temel optimizasyonu'
    ],
    disclaimer: DISCLAIMER_TEXT
  };
}
