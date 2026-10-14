/**
 * SENİN MARKAN — HERO v2 DURUM MAKİNESİ (showcase.ts)
 *
 * Sorumluluk:
 * - 6 sektör arasındaki vitrin geçişlerini deterministik ve saf (pure) fonksiyonlarla yönetir.
 * - Otomatik tur mantığı: Yalnızca TEK TUR döner (6 sektör) ve durur, asla tekrar başlamaz.
 * - Kullanıcı etkileşimi (tıklama, klavye, dokunma) anında döngü kalıcı olarak durur.
 * - Fare/odak çerçevenin üstünde, sekme gizliyken veya ekran dışındayken duraklar (pause).
 * - Reduced motion, lite mode veya HERO_AUTOPLAY=false durumunda otomatik tur hiç başlamaz.
 * - Roving tabindex klavye erişilebilirliğini (Ok tuşları, Home, End) yönetir.
 */

import { HERO_SECTORS, DEFAULT_SECTOR_ID } from '../../data/hero/sectors';

export interface ShowcaseState {
  currentIndex: number;
  sectorId: string;
  isAutoPlaying: boolean;
  isPaused: boolean;
  hasUserInteracted: boolean;
  hasCompletedCycle: boolean;
  cycleStepCount: number;
  autoPlayEnabled: boolean;
}

export interface ShowcaseOptions {
  initialIndex?: number;
  autoPlayEnabled?: boolean;
  isReducedMotion?: boolean;
  isLiteMode?: boolean;
}

/**
 * İlk vitrin durumunu oluşturur
 */
export function createShowcaseState(options: ShowcaseOptions = {}): ShowcaseState {
  const {
    initialIndex = 0,
    autoPlayEnabled = true,
    isReducedMotion = false,
    isLiteMode = false
  } = options;

  const validIndex = (initialIndex >= 0 && initialIndex < HERO_SECTORS.length)
    ? initialIndex
    : 0;

  const canPlay = autoPlayEnabled && !isReducedMotion && !isLiteMode;

  return {
    currentIndex: validIndex,
    sectorId: HERO_SECTORS[validIndex]?.id || DEFAULT_SECTOR_ID,
    isAutoPlaying: canPlay,
    isPaused: false,
    hasUserInteracted: false,
    hasCompletedCycle: false,
    cycleStepCount: 0,
    autoPlayEnabled: canPlay
  };
}

/**
 * Belirli bir sektörü seçer.
 * Eğer kullanıcı tetiklediyse (click/keyboard) otomatik tur kalıcı olarak sonlandırılır.
 */
export function selectSector(
  state: ShowcaseState,
  targetIndex: number,
  isUserTriggered: boolean = false
): ShowcaseState {
  if (targetIndex < 0 || targetIndex >= HERO_SECTORS.length) {
    return state;
  }

  const nextSectorId = HERO_SECTORS[targetIndex].id;

  if (isUserTriggered) {
    return {
      ...state,
      currentIndex: targetIndex,
      sectorId: nextSectorId,
      hasUserInteracted: true,
      isAutoPlaying: false,
      isPaused: false
    };
  }

  return {
    ...state,
    currentIndex: targetIndex,
    sectorId: nextSectorId
  };
}

/**
 * Otomatik tur adımını ilerletir (Tek tur döngüsü).
 * 6 sektör tamamlandığında tur biter ve durur (`hasCompletedCycle: true`).
 */
export function advanceAutoPlay(
  state: ShowcaseState,
  totalSectors: number = HERO_SECTORS.length
): ShowcaseState {
  if (
    !state.isAutoPlaying ||
    state.isPaused ||
    state.hasUserInteracted ||
    state.hasCompletedCycle ||
    !state.autoPlayEnabled
  ) {
    return state;
  }

  const nextStepCount = state.cycleStepCount + 1;

  // 6 sektör gezildiyse (5 geçiş) tur tamamlanır ve durur
  if (nextStepCount >= totalSectors) {
    return {
      ...state,
      isAutoPlaying: false,
      hasCompletedCycle: true,
      cycleStepCount: nextStepCount
    };
  }

  const nextIndex = (state.currentIndex + 1) % totalSectors;

  return {
    ...state,
    currentIndex: nextIndex,
    sectorId: HERO_SECTORS[nextIndex].id,
    cycleStepCount: nextStepCount
  };
}

/**
 * Fare/odak üzerindeyken veya sekme gizliyken duraklatır
 */
export function pauseAutoPlay(state: ShowcaseState): ShowcaseState {
  if (!state.isAutoPlaying || state.hasUserInteracted || state.hasCompletedCycle) {
    return state;
  }
  return {
    ...state,
    isPaused: true
  };
}

/**
 * Fare/odak ayrıldığında devam ettirir (kullanıcı tıklamamışsa)
 */
export function resumeAutoPlay(state: ShowcaseState): ShowcaseState {
  if (!state.isAutoPlaying || state.hasUserInteracted || state.hasCompletedCycle) {
    return state;
  }
  return {
    ...state,
    isPaused: false
  };
}

/**
 * Otomatik turu kalıcı olarak durdurur
 */
export function stopAutoPlayPermanently(state: ShowcaseState): ShowcaseState {
  return {
    ...state,
    isAutoPlaying: false,
    hasUserInteracted: true,
    isPaused: false
  };
}

/**
 * Roving tabindex klavye gezinme yöneticisi
 */
export function handleKeyNavigation(
  state: ShowcaseState,
  key: string,
  totalSectors: number = HERO_SECTORS.length
): { state: ShowcaseState; handled: boolean } {
  let nextIndex = state.currentIndex;
  let handled = false;

  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      nextIndex = (state.currentIndex + 1) % totalSectors;
      handled = true;
      break;
    case 'ArrowLeft':
    case 'ArrowUp':
      nextIndex = (state.currentIndex - 1 + totalSectors) % totalSectors;
      handled = true;
      break;
    case 'Home':
      nextIndex = 0;
      handled = true;
      break;
    case 'End':
      nextIndex = totalSectors - 1;
      handled = true;
      break;
    default:
      handled = false;
  }

  if (handled && nextIndex !== state.currentIndex) {
    return {
      state: selectSector(state, nextIndex, true),
      handled: true
    };
  }

  return { state, handled };
}
