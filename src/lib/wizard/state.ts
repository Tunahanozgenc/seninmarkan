/**
 * SENİN MARKAN — TEKLİF SİHİRBAZI BELLEK DURUMU VE URL SENKRONİZASYONU
 *
 * Kesin Kurallar:
 * - Sıfır cookie / localStorage / sessionStorage.
 * - Yalnızca tarayıcı belleği (in-memory) ve URL query string senkronizasyonu.
 * - XSS & enjeksiyona karşı katı izin listesi (whitelist) doğrulaması.
 */

import { WIZARD_ALLOWED } from '../../data/wizard/steps';

export interface WizardState {
  currentStep: number;
  sector: string;
  sectorLabel: string;
  existing: string;
  existingLabel: string;
  mobile: string;
  mobileLabel: string;
  actions: string[];
  actionsLabels: string[];
  channels: string[];
  channelsLabels: string[];
  payment: string[];
  paymentLabels: string[];
  cms: string[];
  cmsLabels: string[];
  extras: string[];
  extrasLabels: string[];
  extrasNote: string;
  pageLoadTime: number;
}

export const TOTAL_STEPS = 9;

export const STEP_NAMES = [
  'İşletme Alanı',
  'Mevcut Altyapı',
  'Müşteri Aksiyonları',
  'Talep Kanalları',
  'Ödeme Tercihi',
  'İçerik Yönetimi',
  'Mobil Seçenekleri',
  'Ek Özellikler',
  'İletişim & Özet'
];

/**
 * Boş ve güvenli başlangıç durumu üretir.
 */
export function createInitialWizardState(): WizardState {
  return {
    currentStep: 1,
    sector: '',
    sectorLabel: '',
    existing: '',
    existingLabel: '',
    mobile: 'web',
    mobileLabel: 'Responsive Web (Standart)',
    actions: [],
    actionsLabels: [],
    channels: [],
    channelsLabels: [],
    payment: [],
    paymentLabels: [],
    cms: [],
    cmsLabels: [],
    extras: [],
    extrasLabels: [],
    extrasNote: '',
    pageLoadTime: Date.now()
  };
}

/**
 * URL sorgu parametrelerinden izinli verileri ayıklayarak durumu günceller.
 */
export function hydrateStateFromQuery(search: string, state: WizardState): void {
  if (!search) return;
  const params = new URLSearchParams(search);

  // Tekli Seçimler
  const sector = params.get('sector');
  if (sector && WIZARD_ALLOWED.sector.includes(sector)) {
    state.sector = sector;
  }

  const existing = params.get('existing');
  if (existing && WIZARD_ALLOWED.existing.includes(existing)) {
    state.existing = existing;
  }

  const mobile = params.get('mobile');
  if (mobile && WIZARD_ALLOWED.mobile.includes(mobile)) {
    state.mobile = mobile;
  }

  // Çoklu Seçimler
  const parseMulti = (key: keyof typeof WIZARD_ALLOWED, targetArr: string[]) => {
    const raw = params.get(key);
    if (!raw) return;
    const allowed = WIZARD_ALLOWED[key] as string[];
    raw.split(',').forEach(item => {
      const clean = item.trim();
      if (allowed.includes(clean) && !targetArr.includes(clean)) {
        targetArr.push(clean);
      }
    });
  };

  parseMulti('actions', state.actions);
  parseMulti('channels', state.channels);
  parseMulti('payment', state.payment);
  parseMulti('cms', state.cms);
  parseMulti('extras', state.extras);

  // Eski paket parametresi gelirse aksiyonları ön tanımla
  const legacyPkg = params.get('package');
  if (legacyPkg && ['vitrin', 'katalog', 'isletme', 'ozel'].includes(legacyPkg)) {
    const pkgToActions: Record<string, string[]> = {
      vitrin: ['info'],
      katalog: ['info', 'catalog', 'order'],
      isletme: ['info', 'booking'],
      ozel: []
    };
    const defaultActions = pkgToActions[legacyPkg] || [];
    defaultActions.forEach(act => {
      if (!state.actions.includes(act)) state.actions.push(act);
    });
  }
}

/**
 * Durumu URL sorgu parametrelerine dönüştürür (paylaşılabilir teklif taslağı için).
 */
export function serializeStateToQuery(state: WizardState): string {
  const params = new URLSearchParams();

  if (state.sector) params.set('sector', state.sector);
  if (state.existing) params.set('existing', state.existing);
  if (state.mobile && state.mobile !== 'web') params.set('mobile', state.mobile);
  if (state.actions.length > 0) params.set('actions', state.actions.join(','));
  if (state.channels.length > 0) params.set('channels', state.channels.join(','));
  if (state.payment.length > 0) params.set('payment', state.payment.join(','));
  if (state.cms.length > 0) params.set('cms', state.cms.join(','));
  if (state.extras.length > 0) params.set('extras', state.extras.join(','));

  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

/**
 * Toplam aktif seçim sayısını hesaplar (özet rozeti ve sayaçlar için).
 */
export function countTotalSelections(state: WizardState): number {
  let count = 0;
  if (state.sector) count++;
  if (state.existing) count++;
  count += state.actions.length;
  count += state.channels.length;
  count += state.payment.length;
  count += state.cms.length;
  if (state.mobile) count++;
  count += state.extras.length;
  return count;
}

/**
 * Adım ilerleme yüzdesini hesaplar (1..100).
 */
export function calculateProgressPct(currentStep: number, total: number = TOTAL_STEPS): number {
  if (total <= 0) return 0;
  const clamped = Math.max(1, Math.min(currentStep, total));
  return Math.round((clamped / total) * 100);
}

/**
 * Form gönderimi ve e-posta özeti için okunabilir kapsam metnini derler.
 */
export function buildScopeSummary(state: WizardState): string {
  const parts = [
    `Sektör: ${state.sectorLabel || '—'}`,
    `Mevcut Altyapı: ${state.existingLabel || '—'}`,
    `Aksiyonlar: ${state.actionsLabels.join(', ') || '—'}`,
    `Kanallar: ${state.channelsLabels.join(', ') || '—'}`,
    `Ödeme: ${state.paymentLabels.join(', ') || '—'}`,
    `CMS: ${state.cmsLabels.join(', ') || '—'}`,
    `Mobil: ${state.mobileLabel || '—'}`,
    `Ekstralar: ${state.extrasLabels.join(', ') || '—'}`,
    state.extrasNote ? `Not: ${state.extrasNote}` : ''
  ];

  return parts.filter(Boolean).join(' | ');
}
