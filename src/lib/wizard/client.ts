/**
 * SENİN MARKAN — TEKLİF SİHİRBAZI İSTEMCİ ETKİLEŞİM YÖNETİCİSİ
 *
 * Sorumluluklar:
 * - Adım geçişleri ve 250ms yön duyarlı animasyonlar (ileri / geri)
 * - Dinamik sektör aurora ışıması güncellemesi
 * - Masaüstü ve mobil özet senkronizasyonu
 * - RFC 5545 iCalendar (.ics) dosya indirme
 * - Anti-spam ve honeypot korumalı Web3Forms gönderimi
 * - Sıfır cookie / localStorage (yalnızca bellek ve URL parametresi)
 */

import {
  createInitialWizardState,
  hydrateStateFromQuery,
  serializeStateToQuery,
  countTotalSelections,
  calculateProgressPct,
  buildScopeSummary,
  TOTAL_STEPS,
  STEP_NAMES
} from './state';
import { recommendPackage } from './recommend';
import { generateICS } from '../demo/ics';
import { WIZARD_ALLOWED } from '../../data/wizard/steps';

export function initWizard(): void {
  const root = document.getElementById('wizard-root');
  if (!root) return;

  const state = createInitialWizardState();
  hydrateStateFromQuery(location.search, state);

  const prevBtn = document.getElementById('wz-prev-btn') as HTMLButtonElement | null;
  const nextBtn = document.getElementById('wz-next-btn') as HTMLButtonElement | null;
  const form = document.getElementById('wz-contact-form') as HTMLFormElement | null;
  const submitBtn = document.getElementById('wz-submit-btn') as HTMLButtonElement | null;
  const submitText = document.getElementById('wz-submit-text');
  const formStatus = document.getElementById('wz-form-status');
  const copyBtn = document.getElementById('wz-copy-btn');
  const copyText = document.getElementById('wz-copy-text');
  const noteTa = document.getElementById('wz-extras-note') as HTMLTextAreaElement | null;
  const noteCounter = document.getElementById('wz-extras-counter');
  const downloadIcsBtn = document.getElementById('wz-download-ics-btn');

  function updateAuroraGlow(): void {
    const selBtn = document.querySelector(`.sector-card[data-value="${state.sector}"]`) as HTMLElement;
    const glow = selBtn?.style.getPropertyValue('--sector-glow') || 'rgba(59, 130, 246, 0.15)';
    root?.style.setProperty('--sector-glow', glow);
  }

  function updatePhaseRail(): void {
    const p1 = document.getElementById('wz-phase-1');
    const p2 = document.getElementById('wz-phase-2');
    const p3 = document.getElementById('wz-phase-3');
    if (!p1 || !p2 || !p3) return;

    p1.className = 'phase-indicator flex items-center gap-2 sm:gap-3.5 p-1.5 sm:p-3 rounded-xl border transition-all ' +
      (state.currentStep > 2 ? 'border-emerald-500/40 bg-emerald-500/10' : state.currentStep <= 2 ? 'border-blue-500/40 bg-blue-500/10' : 'border-white/5 bg-white/[0.02]');

    p2.className = 'phase-indicator flex items-center gap-2 sm:gap-3.5 p-1.5 sm:p-3 rounded-xl border transition-all ' +
      (state.currentStep > 8 ? 'border-emerald-500/40 bg-emerald-500/10' : (state.currentStep >= 3 && state.currentStep <= 8) ? 'border-blue-500/40 bg-blue-500/10' : 'border-white/5 bg-white/[0.02]');

    p3.className = 'phase-indicator flex items-center gap-2 sm:gap-3.5 p-1.5 sm:p-3 rounded-xl border transition-all ' +
      (state.currentStep === 9 ? 'border-purple-500/40 bg-purple-500/10' : 'border-white/5 bg-white/[0.02]');
  }

  function renderStep(direction?: 'forward' | 'backward'): void {
    for (let i = 1; i <= TOTAL_STEPS; i++) {
      const el = document.getElementById(`wz-step-${i}`);
      if (el) {
        el.classList.remove('wz-slide-forward', 'wz-slide-backward');
        if (i === state.currentStep) {
          el.classList.remove('hidden');
          if (direction === 'forward') el.classList.add('wz-slide-forward');
          if (direction === 'backward') el.classList.add('wz-slide-backward');
        } else {
          el.classList.add('hidden');
        }
      }
    }

    const pct = calculateProgressPct(state.currentStep, TOTAL_STEPS);
    const progressBar = document.getElementById('wz-progress-bar');
    const stepLabel = document.getElementById('wz-step-label');
    const stepPct = document.getElementById('wz-step-pct');
    if (progressBar) progressBar.style.width = `${pct}%`;
    if (stepLabel) stepLabel.textContent = `Adım ${state.currentStep} / ${TOTAL_STEPS} — ${STEP_NAMES[state.currentStep - 1]}`;
    if (stepPct) stepPct.textContent = `${pct}%`;

    updatePhaseRail();

    if (prevBtn) prevBtn.classList.toggle('hidden', state.currentStep === 1);
    if (nextBtn) nextBtn.classList.toggle('hidden', state.currentStep === TOTAL_STEPS);

    syncButtons();
    updateSummary();

    if (direction) {
      window.scrollTo({ top: window.scrollY + (root?.getBoundingClientRect().top ?? 0) - 90, behavior: 'smooth' });
      const curEl = document.getElementById(`wz-step-${state.currentStep}`);
      const firstInput = curEl?.querySelector('button, input, textarea') as HTMLElement;
      setTimeout(() => firstInput?.focus(), 80);
    }
  }

  function syncButtons(): void {
    document.querySelectorAll('[data-wz-select]').forEach(el => {
      const btn = el as HTMLButtonElement;
      const key = btn.dataset.wzSelect as string;
      const val = btn.dataset.value as string;
      btn.setAttribute('aria-pressed', (state as any)[key] === val ? 'true' : 'false');
    });

    document.querySelectorAll('[data-wz-multi]').forEach(el => {
      const btn = el as HTMLButtonElement;
      const key = btn.dataset.wzMulti as string;
      const val = btn.dataset.value as string;
      const arr: string[] = (state as any)[key] || [];
      btn.setAttribute('aria-pressed', arr.includes(val) ? 'true' : 'false');
    });
  }

  function updateSummary(): void {
    const setBoth = (dId: string, mId: string, val: string) => {
      const d = document.getElementById(dId);
      const m = document.getElementById(mId);
      if (d) d.textContent = val || '—';
      if (m) m.textContent = val || '—';
    };

    setBoth('sum-sector', 'mob-sum-sector', state.sectorLabel);
    setBoth('sum-existing', 'mob-sum-existing', state.existingLabel);
    setBoth('sum-actions', 'mob-sum-actions', state.actionsLabels.join(', '));
    setBoth('sum-channels', 'mob-sum-channels', state.channelsLabels.join(', '));
    setBoth('sum-payment', 'mob-sum-payment', state.paymentLabels.join(', '));
    setBoth('sum-cms', 'mob-sum-cms', state.cmsLabels.join(', '));
    setBoth('sum-mobile', 'mob-sum-mobile', state.mobileLabel);
    setBoth('sum-extras', 'mob-sum-extras', state.extrasLabels.join(', '));

    const rec = recommendPackage(state);
    setBoth('sum-package', 'mob-sum-package', rec.name);
    const sumRat = document.getElementById('sum-package-rationale');
    if (sumRat) sumRat.textContent = rec.rationale;

    const scopeEl = document.getElementById('wz-scope-summary') as HTMLInputElement | null;
    if (scopeEl) scopeEl.value = buildScopeSummary(state);
    const pkgEl = document.getElementById('wz-suggested-package') as HTMLInputElement | null;
    if (pkgEl) pkgEl.value = rec.name;

    const keyMeta = document.querySelector('meta[name="web3forms-key"]');
    const keyEl = document.getElementById('wz-access-key') as HTMLInputElement | null;
    if (keyEl && keyMeta) keyEl.value = keyMeta.getAttribute('content') || '';

    const drawerCount = document.getElementById('wz-mobile-drawer-count');
    if (drawerCount) drawerCount.textContent = String(countTotalSelections(state));

    const qs = serializeStateToQuery(state);
    if (qs && history.replaceState) {
      history.replaceState(null, '', location.pathname + qs);
    }
  }

  // Tekli Seçim Butonları
  document.querySelectorAll('[data-wz-select]').forEach(el => {
    el.addEventListener('click', () => {
      const btn = el as HTMLButtonElement;
      const key = btn.dataset.wzSelect as string;
      const val = btn.dataset.value as string;
      if (!(WIZARD_ALLOWED as any)[key]?.includes(val)) return;

      (state as any)[key] = val;
      (state as any)[key + 'Label'] = btn.dataset.label || val;
      if (key === 'sector') updateAuroraGlow();
      syncButtons();
      updateSummary();

      setTimeout(() => {
        if (state.currentStep < TOTAL_STEPS) {
          state.currentStep++;
          renderStep('forward');
        }
      }, 180);
    });
  });

  // Çoklu Seçim Butonları
  document.querySelectorAll('[data-wz-multi]').forEach(el => {
    el.addEventListener('click', () => {
      const btn = el as HTMLButtonElement;
      const key = btn.dataset.wzMulti as string;
      const val = btn.dataset.value as string;
      if (!(WIZARD_ALLOWED as any)[key]?.includes(val)) return;

      const arr: string[] = (state as any)[key];
      const lbls: string[] = (state as any)[key + 'Labels'];

      if (val === 'uncertain' || val === 'none' || val === 'no') {
        (state as any)[key] = [val];
        (state as any)[key + 'Labels'] = [btn.dataset.label || val];
      } else {
        const cleanArr = arr.filter(v => v !== 'uncertain' && v !== 'none' && v !== 'no');
        const cleanLbls = lbls.filter((_, i) => arr[i] !== 'uncertain' && arr[i] !== 'none' && arr[i] !== 'no');
        const idx = cleanArr.indexOf(val);
        if (idx >= 0) {
          cleanArr.splice(idx, 1);
          cleanLbls.splice(idx, 1);
        } else {
          cleanArr.push(val);
          cleanLbls.push(btn.dataset.label || val);
        }
        (state as any)[key] = cleanArr;
        (state as any)[key + 'Labels'] = cleanLbls;
      }
      syncButtons();
      updateSummary();
    });
  });

  // Not Alanı
  if (noteTa && noteCounter) {
    noteTa.addEventListener('input', () => {
      noteCounter.textContent = `${noteTa.value.length} / 300`;
      state.extrasNote = noteTa.value.slice(0, 300);
      updateSummary();
    });
  }

  // İleri / Geri Navigasyon
  prevBtn?.addEventListener('click', () => {
    if (state.currentStep > 1) {
      state.currentStep--;
      renderStep('backward');
    }
  });

  nextBtn?.addEventListener('click', () => {
    if (state.currentStep < TOTAL_STEPS) {
      state.currentStep++;
      renderStep('forward');
    }
  });

  // Klavye Desteği
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' && e.altKey && state.currentStep < TOTAL_STEPS) {
      state.currentStep++;
      renderStep('forward');
    }
    if (e.key === 'ArrowLeft' && e.altKey && state.currentStep > 1) {
      state.currentStep--;
      renderStep('backward');
    }
  });

  // Mobil Bottom Sheet
  const mobModal = document.getElementById('wz-mobile-modal');
  document.getElementById('wz-mobile-drawer-btn')?.addEventListener('click', () => mobModal?.classList.remove('hidden'));
  document.getElementById('wz-mobile-modal-close')?.addEventListener('click', () => mobModal?.classList.add('hidden'));
  document.getElementById('wz-mobile-modal-continue')?.addEventListener('click', () => mobModal?.classList.add('hidden'));
  mobModal?.addEventListener('click', e => {
    if (e.target === mobModal) mobModal.classList.add('hidden');
  });

  // iCalendar (.ics) İndirme
  downloadIcsBtn?.addEventListener('click', () => {
    const icsContent = generateICS({
      uid: `teklif-${Date.now()}`,
      summary: 'Senin Markan — Ön Analiz Takip Hatırlatması',
      description: 'Senin Markan web projesi ön analiz ve kapsam görüşmesi takibi.',
      startIso: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      durationMinutes: 30
    });
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'senin-markan-on-analiz.ics';
    link.click();
    URL.revokeObjectURL(link.href);
  });

  // Panoya Kopyalama
  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(`Senin Markan Teklif Özeti:\n${buildScopeSummary(state)}`);
      if (copyText) {
        copyText.textContent = 'Kopyalandı!';
        setTimeout(() => { copyText.textContent = 'Özeti Kopyala'; }, 2000);
      }
    } catch {
      if (copyText) copyText.textContent = 'Kopyalanamadı';
    }
  });

  // Web3Forms Gönderimi
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    if (!submitBtn || !submitText || !formStatus) return;

    if (Date.now() - state.pageLoadTime < 3000) {
      showStatus('warning', 'Lütfen formu göndermeden önce bilgilerinizi kontrol edin.');
      return;
    }
    const honeypot = form.querySelector('[name="botfield"]') as HTMLInputElement;
    if (honeypot?.value) return;

    const nameEl = document.getElementById('wz-name') as HTMLInputElement;
    const contactEl = document.getElementById('wz-contact-info') as HTMLInputElement;
    const kvkkEl = document.getElementById('wz-kvkk') as HTMLInputElement;
    if (!nameEl.value.trim()) { showStatus('error', 'Lütfen adınızı ve soyadınızı girin.'); nameEl.focus(); return; }
    if (!contactEl.value.trim()) { showStatus('error', 'Lütfen telefon numaranızı veya e-posta adresinizi girin.'); contactEl.focus(); return; }
    if (!kvkkEl.checked) { showStatus('error', 'Lütfen KVKK metnini onaylayın.'); kvkkEl.focus(); return; }

    const keyEl = document.getElementById('wz-access-key') as HTMLInputElement;
    if (!keyEl?.value) {
      showStatus('warning', 'Form sistemi şu an meşgul; lütfen doğrudan iletişim sayfamızdan bize ulaşın.');
      return;
    }

    updateSummary();
    submitBtn.disabled = true;
    submitText.textContent = 'Gönderiliyor…';
    formStatus.className = 'hidden';

    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 10000);
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: new FormData(form),
        signal: ctrl.signal
      });
      clearTimeout(t);
      if (res.ok) {
        form.classList.add('hidden');
        document.getElementById('wz-summary-card')?.classList.add('hidden');
        document.getElementById('wz-success-screen')?.classList.remove('hidden');
        prevBtn?.classList.add('hidden');
        nextBtn?.classList.add('hidden');
        document.getElementById('wz-q9')?.classList.add('hidden');
        (window as any).va?.('event', { name: 'wizard_submit' });
      } else {
        throw new Error('Web3Forms response not ok');
      }
    } catch {
      submitBtn.disabled = false;
      submitText.textContent = 'Ön Analiz Talebini Gönder';
      showStatus('error', 'Talep iletilemedi. Lütfen internet bağlantınızı kontrol edip tekrar deneyin.');
    }
  });

  function showStatus(type: 'success' | 'error' | 'warning', msg: string): void {
    if (!formStatus) return;
    const cls = {
      success: 'bg-emerald-900/40 border border-emerald-500/40 text-emerald-300',
      error: 'bg-rose-900/40 border border-rose-500/40 text-rose-300',
      warning: 'bg-yellow-900/40 border border-yellow-500/40 text-yellow-300'
    };
    formStatus.className = `text-xs rounded-xl px-4 py-3 ${cls[type]}`;
    formStatus.textContent = msg;
  }

  // Başlat
  renderStep();
  updateAuroraGlow();
}
