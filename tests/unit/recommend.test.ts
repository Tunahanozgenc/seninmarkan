import { describe, it, expect } from 'vitest';
import { recommendPackage, type WizardSelections } from '../../src/lib/wizard/recommend';

describe('recommendPackage - Kural Tabanlı Teklif Öneri Motoru', () => {
  it('boş veya belirsiz seçimlerde ön analiz tavsiyesi döner', () => {
    const emptySelections: WizardSelections = {
      actions: [],
      channels: [],
      payment: [],
      cms: [],
      extras: []
    };

    const rec = recommendPackage(emptySelections);
    expect(rec.isPreliminary).toBe(true);
    expect(rec.name).toBe('Ön analizde netleşir');
    expect(rec.disclaimer).toContain('ücretsiz ön analizin ardından netleşir');
    expect(rec.highlights.length).toBeGreaterThanOrEqual(2);

    const uncertainOnly: WizardSelections = {
      actions: ['uncertain'],
      channels: ['uncertain'],
      payment: ['uncertain'],
      cms: ['uncertain'],
      extras: ['uncertain']
    };
    const recUncertain = recommendPackage(uncertainOnly);
    expect(recUncertain.isPreliminary).toBe(true);
    expect(recUncertain.name).toBe('Ön analizde netleşir');
  });

  it('yalnızca iletişim ve güven odaklı seçimlerde Dijital Vitrin önerir', () => {
    const vitrinSel: WizardSelections = {
      sector: 'berber',
      actions: ['info'],
      channels: ['phone', 'whatsapp'],
      payment: ['none'],
      cms: ['no'],
      extras: ['map-seo']
    };

    const rec = recommendPackage(vitrinSel);
    expect(rec.slug).toBe('vitrin');
    expect(rec.name).toBe('Dijital Vitrin');
    expect(rec.isPreliminary).toBe(false);
    expect(rec.highlights).toContain('Harita, telefon ve iletişim kanalları entegrasyonu');
  });

  it('katalog veya sipariş aksiyonu olduğunda Katalog & Yönetim önerir', () => {
    const catalogSel: WizardSelections = {
      sector: 'kuyumcu',
      actions: ['info', 'catalog'],
      channels: ['whatsapp'],
      payment: ['transfer'],
      cms: ['product'],
      extras: []
    };

    const rec = recommendPackage(catalogSel);
    expect(rec.slug).toBe('katalog');
    expect(rec.name).toBe('Katalog & Yönetim');
    expect(rec.highlights).toContain('Kategori ve ürün/menü sergileme vitrini');
  });

  it('randevu ve takvim kontrolü olduğunda İşletme Araçları önerir', () => {
    const bookingSel: WizardSelections = {
      sector: 'guzellik',
      actions: ['info', 'booking'],
      channels: ['panel'],
      payment: ['deposit'],
      cms: ['booking-mgmt'],
      extras: ['sms']
    };

    const rec = recommendPackage(bookingSel);
    expect(rec.slug).toBe('isletme');
    expect(rec.name).toBe('İşletme Araçları');
    expect(rec.highlights).toContain('Online randevu / masa rezervasyonu akışı');
    expect(rec.highlights).toContain('Randevu öncesi kapora tahsilat desteği');
  });

  it('flutter mobil veya crm ekstrası seçildiğinde Özel Çözüm & Mimari önerir', () => {
    const flutterSel: WizardSelections = {
      sector: 'restoran',
      actions: ['order'],
      channels: ['panel'],
      payment: ['online'],
      cms: ['product'],
      mobile: 'flutter',
      extras: []
    };

    const recFlutter = recommendPackage(flutterSel);
    expect(recFlutter.slug).toBe('ozel');
    expect(recFlutter.name).toBe('Özel Çözüm & Mimari');
    expect(recFlutter.highlights).toContain('iOS ve Android native mağaza yayını');

    const crmSel: WizardSelections = {
      sector: 'emlak',
      actions: ['catalog'],
      channels: ['form-email'],
      payment: ['none'],
      cms: ['text-photo'],
      mobile: 'web',
      extras: ['crm']
    };

    const recCrm = recommendPackage(crmSel);
    expect(recCrm.slug).toBe('ozel');
    expect(recCrm.highlights).toContain('Harici CRM / muhasebe / API entegrasyonu');
  });

  it('diğer sektör seçildiğinde özel mimari kurgusu döner', () => {
    const digerSel: WizardSelections = {
      sector: 'diger',
      actions: ['info', 'order'],
      channels: ['whatsapp'],
      payment: ['transfer'],
      cms: ['no'],
      extras: []
    };

    const rec = recommendPackage(digerSel);
    expect(rec.slug).toBe('ozel');
  });

  it('her zaman süre vaatsiz şeffaf yasal uyarı içerir', () => {
    const rec = recommendPackage({
      actions: ['booking'],
      channels: [],
      payment: [],
      cms: [],
      extras: []
    });
    expect(rec.disclaimer).toBe('Kapsam, fiyat ve takvim ücretsiz ön analizin ardından netleşir.');
  });
});
