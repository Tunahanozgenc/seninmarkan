import type { HeroSectorData } from './types';
import { berberHeroData } from './berber';
import { guzellikHeroData } from './guzellik';
import { restoranHeroData } from './restoran';
import { kuyumcuHeroData } from './kuyumcu';
import { emlakHeroData } from './emlak';
import { yoreselHeroData } from './yoresel';

export * from './types';
export {
  berberHeroData,
  guzellikHeroData,
  restoranHeroData,
  kuyumcuHeroData,
  emlakHeroData,
  yoreselHeroData
};

export const HERO_SECTORS: HeroSectorData[] = [
  berberHeroData,
  guzellikHeroData,
  restoranHeroData,
  kuyumcuHeroData,
  emlakHeroData,
  yoreselHeroData
];

export const HERO_SECTORS_MAP: Record<string, HeroSectorData> = {
  'berber': berberHeroData,
  'guzellik-merkezi': guzellikHeroData,
  'restoran': restoranHeroData,
  'kuyumcu': kuyumcuHeroData,
  'emlak': emlakHeroData,
  'yoresel-urunler': yoreselHeroData
};
