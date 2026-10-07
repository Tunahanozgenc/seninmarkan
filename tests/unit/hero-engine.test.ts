import { describe, it, expect } from 'vitest';
import {
  createInitialHeroState,
  selectSector,
  selectService,
  selectSlot,
  submitBooking,
  resetHeroState,
  jumpToStep
} from '../../src/lib/hero/engine';

describe('Hero Engine State Machine Tests', () => {
  it('creates clean initial state for berber sector', () => {
    const s = createInitialHeroState('berber');
    expect(s.sectorId).toBe('berber');
    expect(s.step).toBe(1);
    expect(s.selectedServiceId).toBeNull();
    expect(s.isConfirmed).toBe(false);
    expect(s.kpi).toBe(8);
    expect(s.rows.length).toBe(2);
  });

  it('selects sector cleanly and resets selection', () => {
    let s = createInitialHeroState('berber');
    s = selectService(s, 'b1', true);
    s = selectSector(s, 'restoran');
    expect(s.sectorId).toBe('restoran');
    expect(s.step).toBe(1);
    expect(s.selectedServiceId).toBeNull();
    expect(s.kpi).toBe(18);
  });

  it('progresses through booking flow to confirmation and increments KPI', () => {
    let s = createInitialHeroState('berber');
    s = selectService(s, 'b1', true);
    expect(s.step).toBe(2);
    expect(s.selectedServiceId).toBe('b1');

    s = selectSlot(s, '14:30', true);
    expect(s.selectedSlot).toBe('14:30');

    s = submitBooking(s, true);
    expect(s.step).toBe(3);
    expect(s.isConfirmed).toBe(true);
    expect(s.kpi).toBe(9); // 8 + 1
    expect(s.rows[0].isNew).toBe(true);
    expect(s.rows[0].service).toBe('Saç & Sakal Bakımı');
  });

  it('resets state cleanly to step 1', () => {
    let s = createInitialHeroState('berber');
    s = submitBooking(s, true);
    s = resetHeroState(s);
    expect(s.step).toBe(1);
    expect(s.isConfirmed).toBe(false);
    expect(s.kpi).toBe(8);
  });

  it('supports direct step jumping', () => {
    let s = createInitialHeroState('guzellik-merkezi');
    s = jumpToStep(s, 3);
    expect(s.step).toBe(3);
    expect(s.isConfirmed).toBe(true);
    expect(s.kpi).toBe(13); // 12 + 1
  });
});
