import type { DemoConfig } from './types';
import { berberConfig } from './berber';
import { guzellikConfig } from './guzellik-merkezi';
import { restoranConfig } from './restoran';
import { kuyumcuConfig } from './kuyumcu';
import { emlakConfig } from './emlak';
import { yoreselConfig } from './yoresel-urunler';

export * from './types';
export { berberConfig } from './berber';
export { guzellikConfig } from './guzellik-merkezi';
export { restoranConfig } from './restoran';
export { kuyumcuConfig } from './kuyumcu';
export { emlakConfig } from './emlak';
export { yoreselConfig } from './yoresel-urunler';

export const DEMO_CONFIGS: Record<string, DemoConfig> = {
  berber: berberConfig,
  'guzellik-merkezi': guzellikConfig,
  restoran: restoranConfig,
  kuyumcu: kuyumcuConfig,
  emlak: emlakConfig,
  'yoresel-urunler': yoreselConfig,
};

export function getDemoConfig(id: string): DemoConfig | undefined {
  return DEMO_CONFIGS[id];
}
