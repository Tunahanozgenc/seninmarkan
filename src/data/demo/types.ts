export interface DemoFeatures {
  standard: string[];
  optional: string[];
}

export type DemoThemeColor = 'amber' | 'rose' | 'emerald' | 'blue' | 'indigo' | 'purple' | 'slate';

export interface BaseDemoConfig {
  id: string;
  businessName: string;
  demoTitle: string;
  demoDesc: string;
  sectorName: string;
  themeColor: DemoThemeColor;
  inThisDemo: string;
  features: DemoFeatures;
  defaultChannels: string[];
  defaultPayment: string;
  hasStickyBar?: boolean;
}

export interface BerberStaff {
  id: string;
  name: string;
  title: string;
  initials: string;
  spec: string;
  status: 'available' | 'busy';
}

export interface BerberService {
  id: string;
  name: string;
  duration: number;
  price: number;
  badge: string | null;
  desc: string;
}

export interface BerberExtraService {
  id: string;
  name: string;
  duration: number;
  price: number;
  desc: string;
}

export interface BerberConfig extends BaseDemoConfig {
  staff: BerberStaff[];
  services: BerberService[];
  extraServices: BerberExtraService[];
  timeSlots: string[];
}

export interface GuzellikExpert {
  id: string;
  name: string;
  title: string;
  initials: string;
  exp: string;
  status: 'available' | 'busy';
}

export interface GuzellikService {
  id: string;
  name: string;
  duration: number;
  price: number;
  badge: string | null;
  desc: string;
}

export interface GuzellikPackage {
  id: string;
  name: string;
  sessions: number;
  price: number;
  discount: string;
  desc: string;
}

export interface GuzellikExtra {
  id: string;
  name: string;
  duration: number;
  price: number;
  desc: string;
}

export interface GuzellikConfig extends BaseDemoConfig {
  experts: GuzellikExpert[];
  singleServices: GuzellikService[];
  packages: GuzellikPackage[];
  extras: GuzellikExtra[];
  timeSlots: string[];
}

export interface RestoranTable {
  id: string;
  area: 'bahce' | 'teras' | 'salon';
  areaName: string;
  name: string;
  cap: number;
  status: 'available' | 'busy';
  x: number;
  y: number;
}

export interface RestoranMenuItem {
  id: string;
  name: string;
  desc: string;
  price: number;
  badge: string;
}

export interface RestoranPreOrderItem {
  id: string;
  name: string;
  desc: string;
  price: number;
}

export interface RestoranConfig extends BaseDemoConfig {
  tables: RestoranTable[];
  signatureMenu: RestoranMenuItem[];
  preOrderItems: RestoranPreOrderItem[];
  timeSlots: string[];
}

export interface KuyumcuRate {
  name: string;
  price: string;
  note: string;
  unit: string;
}

export interface KuyumcuItem {
  id: string;
  title: string;
  category: string;
  spec: string;
  badge: string;
  price: number;
  priceFormatted: string;
  code: string;
  metal: string;
  weight: string;
  description: string;
}

export interface KuyumcuConfig extends BaseDemoConfig {
  sampleRates: KuyumcuRate[];
  jewelryItems: KuyumcuItem[];
}

export interface EmlakProperty {
  id: string;
  title: string;
  category: 'satilik' | 'kiralik';
  type: string;
  location: string;
  specs: { rooms: string; area: string; bath: string; floor: string };
  price: number;
  priceFormatted: string;
  badge: string;
  consultant: string;
  consultantInitial: string;
  description: string;
}

export interface EmlakConsultant {
  name: string;
  title: string;
  initial: string;
  status: 'available' | 'busy';
}

export interface EmlakConfig extends BaseDemoConfig {
  properties: EmlakProperty[];
  consultants: EmlakConsultant[];
}

export interface YoreselProductWeightOpt {
  label: string;
  key: string;
  priceFormatted: string;
}

export interface YoreselProduct {
  id: string;
  name: string;
  desc: string;
  badge: string;
  code: string;
  prices: Record<string, number>;
  weightOpts: YoreselProductWeightOpt[];
}

export interface YoreselConfig extends BaseDemoConfig {
  products: YoreselProduct[];
}

export type DemoConfig =
  | BerberConfig
  | GuzellikConfig
  | RestoranConfig
  | KuyumcuConfig
  | EmlakConfig
  | YoreselConfig;
