import { describe, it, expect } from 'vitest';
import { DEMO_CONFIGS, getDemoConfig } from '../../src/data/demo';

describe('Demo Configurations', () => {
  const expectedDemos = ['berber', 'guzellik-merkezi', 'restoran', 'kuyumcu', 'emlak', 'yoresel-urunler'];

  it('contains all 6 expected demo configurations', () => {
    expect(Object.keys(DEMO_CONFIGS).length).toBe(6);
    expectedDemos.forEach((id) => {
      const config = getDemoConfig(id);
      expect(config).toBeDefined();
      expect(config?.id).toBe(id);
      expect(config?.businessName).toBeTruthy();
      expect(config?.demoTitle).toBeTruthy();
      expect(config?.features.standard.length).toBeGreaterThan(0);
    });
  });

  it('berber config has valid staff and services', () => {
    const berber = getDemoConfig('berber') as any;
    expect(berber.staff.length).toBe(3);
    expect(berber.services.length).toBeGreaterThan(0);
    expect(berber.timeSlots.length).toBeGreaterThan(0);
  });

  it('restoran config has tables and menu items', () => {
    const restoran = getDemoConfig('restoran') as any;
    expect(restoran.tables.length).toBeGreaterThan(0);
    expect(restoran.signatureMenu.length).toBeGreaterThan(0);
  });

  it('kuyumcu config has jewelry items and sample rates', () => {
    const kuyumcu = getDemoConfig('kuyumcu') as any;
    expect(kuyumcu.jewelryItems.length).toBeGreaterThan(0);
    expect(kuyumcu.sampleRates.length).toBeGreaterThan(0);
  });

  it('emlak config has properties and consultants', () => {
    const emlak = getDemoConfig('emlak') as any;
    expect(emlak.properties.length).toBeGreaterThan(0);
    expect(emlak.consultants.length).toBeGreaterThan(0);
  });

  it('yoresel config has products with weight options', () => {
    const yoresel = getDemoConfig('yoresel-urunler') as any;
    expect(yoresel.products.length).toBeGreaterThan(0);
    yoresel.products.forEach((prod: any) => {
      expect(prod.weightOpts.length).toBeGreaterThan(0);
    });
  });
});
