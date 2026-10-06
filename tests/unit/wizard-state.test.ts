import { describe, it, expect } from 'vitest';
import {
  createInitialWizardState,
  hydrateStateFromQuery,
  serializeStateToQuery,
  countTotalSelections,
  calculateProgressPct,
  buildScopeSummary
} from '../../src/lib/wizard/state';

describe('wizard state.ts - Bellek Durumu ve URL Senkronizasyonu', () => {
  it('başlangıç durumu güvenli ve temizdir', () => {
    const s = createInitialWizardState();
    expect(s.currentStep).toBe(1);
    expect(s.sector).toBe('');
    expect(s.mobile).toBe('web');
    expect(s.actions).toEqual([]);
    expect(countTotalSelections(s)).toBe(1); // default mobile 'web' counts as 1
  });

  it('URL sorgu parametrelerinden izinli verileri filtreleyerek yükler', () => {
    const s = createInitialWizardState();
    const qs = '?sector=kuyumcu&existing=no&mobile=pwa&actions=info,catalog,malicious_payload&channels=whatsapp&payment=doorstep';
    hydrateStateFromQuery(qs, s);

    expect(s.sector).toBe('kuyumcu');
    expect(s.existing).toBe('no');
    expect(s.mobile).toBe('pwa');
    expect(s.actions).toContain('info');
    expect(s.actions).toContain('catalog');
    expect(s.actions).not.toContain('malicious_payload');
    expect(s.channels).toEqual(['whatsapp']);
    expect(s.payment).toEqual(['doorstep']);
  });

  it('durumu URL sorgu dizesine dönüştürür', () => {
    const s = createInitialWizardState();
    s.sector = 'berber';
    s.existing = 'renewal';
    s.mobile = 'flutter';
    s.actions = ['info', 'booking'];
    s.channels = ['panel'];

    const qs = serializeStateToQuery(s);
    expect(qs).toContain('sector=berber');
    expect(qs).toContain('existing=renewal');
    expect(qs).toContain('mobile=flutter');
    expect(qs).toContain('actions=info%2Cbooking');
    expect(qs).toContain('channels=panel');
  });

  it('ilerleme yüzdesini doğru hesaplar', () => {
    expect(calculateProgressPct(1, 9)).toBe(11);
    expect(calculateProgressPct(5, 9)).toBe(56);
    expect(calculateProgressPct(9, 9)).toBe(100);
  });

  it('kapsam özetini şeffaf şekilde oluşturur', () => {
    const s = createInitialWizardState();
    s.sectorLabel = 'Kuyumcu & Mücevher';
    s.actionsLabels = ['Katalog', 'Fiyat Teklifi'];
    s.extrasNote = 'Özel logo korunsun';

    const summary = buildScopeSummary(s);
    expect(summary).toContain('Sektör: Kuyumcu & Mücevher');
    expect(summary).toContain('Aksiyonlar: Katalog, Fiyat Teklifi');
    expect(summary).toContain('Not: Özel logo korunsun');
  });
});
