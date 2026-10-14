import { describe, it, expect } from 'vitest';
import {
  createShowcaseState,
  selectSector,
  advanceAutoPlay,
  pauseAutoPlay,
  resumeAutoPlay,
  stopAutoPlayPermanently,
  handleKeyNavigation
} from '../../src/lib/hero/showcase';
import { HERO_SECTORS } from '../../src/data/hero/sectors';

describe('Hero Showcase v2 Durum Makinesi Birim Testleri', () => {
  it('varsayılan başlangıç durumunu doğru oluşturur', () => {
    const s = createShowcaseState();
    expect(s.currentIndex).toBe(0);
    expect(s.sectorId).toBe(HERO_SECTORS[0].id);
    expect(s.isAutoPlaying).toBe(true);
    expect(s.isPaused).toBe(false);
    expect(s.hasUserInteracted).toBe(false);
    expect(s.hasCompletedCycle).toBe(false);
    expect(s.cycleStepCount).toBe(0);
  });

  it('reduced-motion modunda otomatik turu devre dışı bırakır', () => {
    const s = createShowcaseState({ isReducedMotion: true });
    expect(s.isAutoPlaying).toBe(false);
    expect(s.autoPlayEnabled).toBe(false);
  });

  it('lite modda otomatik turu devre dışı bırakır', () => {
    const s = createShowcaseState({ isLiteMode: true });
    expect(s.isAutoPlaying).toBe(false);
    expect(s.autoPlayEnabled).toBe(false);
  });

  it('autoPlayEnabled=false bayrağında otomatik turu başlatmaz', () => {
    const s = createShowcaseState({ autoPlayEnabled: false });
    expect(s.isAutoPlaying).toBe(false);
    expect(s.autoPlayEnabled).toBe(false);
  });

  it('kullanıcı seçimi yapıldığında otomatik turu kalıcı durdurur ve sektörü seçer', () => {
    let s = createShowcaseState();
    s = selectSector(s, 2, true); // Kullanıcı 2. sektörü seçti (Restoran)
    expect(s.currentIndex).toBe(2);
    expect(s.sectorId).toBe('restoran');
    expect(s.hasUserInteracted).toBe(true);
    expect(s.isAutoPlaying).toBe(false);

    // Sonrasında advanceAutoPlay çağrılsa bile ilerlemez
    const sAfter = advanceAutoPlay(s);
    expect(sAfter.currentIndex).toBe(2);
    expect(sAfter.sectorId).toBe('restoran');
  });

  it('otomatik tur TEK BİR TUR döner ve 6 sektörden sonra durur', () => {
    let s = createShowcaseState();
    expect(s.currentIndex).toBe(0);

    // 1. adım: 0 -> 1
    s = advanceAutoPlay(s);
    expect(s.currentIndex).toBe(1);
    expect(s.hasCompletedCycle).toBe(false);

    // 2. adım: 1 -> 2
    s = advanceAutoPlay(s);
    expect(s.currentIndex).toBe(2);

    // 3. adım: 2 -> 3
    s = advanceAutoPlay(s);
    expect(s.currentIndex).toBe(3);

    // 4. adım: 3 -> 4
    s = advanceAutoPlay(s);
    expect(s.currentIndex).toBe(4);

    // 5. adım: 4 -> 5
    s = advanceAutoPlay(s);
    expect(s.currentIndex).toBe(5);

    // 6. adım: 5 -> tur biter ve durur (tek tur kuralı)
    s = advanceAutoPlay(s);
    expect(s.hasCompletedCycle).toBe(true);
    expect(s.isAutoPlaying).toBe(false);

    // Tekrar çağrıldığında asla yeniden başlamaz
    const sFrozen = advanceAutoPlay(s);
    expect(sFrozen.hasCompletedCycle).toBe(true);
    expect(sFrozen.isAutoPlaying).toBe(false);
    expect(sFrozen.currentIndex).toBe(5);
  });

  it('fare/odak üzerinde pauseAutoPlay ve resumeAutoPlay doğru çalışır', () => {
    let s = createShowcaseState();
    s = pauseAutoPlay(s);
    expect(s.isPaused).toBe(true);

    // Duraklatılmışken ilerleme olmaz
    const sPaused = advanceAutoPlay(s);
    expect(sPaused.currentIndex).toBe(0);

    s = resumeAutoPlay(s);
    expect(s.isPaused).toBe(false);

    s = advanceAutoPlay(s);
    expect(s.currentIndex).toBe(1);
  });

  it('stopAutoPlayPermanently ile kalıcı kapatma sağlanır', () => {
    let s = createShowcaseState();
    s = stopAutoPlayPermanently(s);
    expect(s.isAutoPlaying).toBe(false);
    expect(s.hasUserInteracted).toBe(true);

    s = resumeAutoPlay(s);
    expect(s.isPaused).toBe(false);
    expect(s.isAutoPlaying).toBe(false);
  });

  it('roving tabindex klavye yönlendirmesi (Oklar, Home, End) çalışır ve kullanıcı etkileşimi sayılır', () => {
    let s = createShowcaseState();

    // ArrowRight: 0 -> 1
    let res = handleKeyNavigation(s, 'ArrowRight');
    expect(res.handled).toBe(true);
    expect(res.state.currentIndex).toBe(1);
    expect(res.state.hasUserInteracted).toBe(true);
    expect(res.state.isAutoPlaying).toBe(false);

    // ArrowLeft: 1 -> 0
    res = handleKeyNavigation(res.state, 'ArrowLeft');
    expect(res.handled).toBe(true);
    expect(res.state.currentIndex).toBe(0);

    // ArrowLeft 0 -> 5 (wrap around)
    res = handleKeyNavigation(res.state, 'ArrowLeft');
    expect(res.handled).toBe(true);
    expect(res.state.currentIndex).toBe(5);

    // Home -> 0
    res = handleKeyNavigation(res.state, 'Home');
    expect(res.handled).toBe(true);
    expect(res.state.currentIndex).toBe(0);

    // End -> 5
    res = handleKeyNavigation(res.state, 'End');
    expect(res.handled).toBe(true);
    expect(res.state.currentIndex).toBe(5);

    // Alakasız tuş
    res = handleKeyNavigation(res.state, 'Escape');
    expect(res.handled).toBe(false);
  });
});
