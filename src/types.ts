export type ClothingCategory =
  | 'top'
  | 'bottom'
  | 'outerwear'
  | 'dress'
  | 'shoes'
  | 'bag'
  | 'accessory';
export type Occasion = 'school' | 'date' | 'party' | 'daily' | 'casual';
export type StylePreference = '' | 'sweet-cool' | 'gyaru' | 'minimal' | 'y2k';
export type ClothingItem = {
  id: string;
  name: string;
  category: ClothingCategory;
  color: string;
  image: string;
  tags: string[];
  createdAt: string;
};
export type WeatherSnapshot = {
  city: string;
  temperatureC: number;
  condition: string;
  apparentTemperatureC?: number;
  precipitationProbability?: number;
  precipitationMm?: number;
  source: 'open-meteo' | 'manual' | 'demo';
  observedAt?: string;
};
export type Outfit = {
  id: string;
  occasion: Occasion;
  style: StylePreference;
  itemIds: string[];
  mustWearItemIds: string[];
  supplementedItemIds: string[];
  selectedItemIds: string[];
  itemSnapshots: ClothingItem[];
  weather: WeatherSnapshot;
  reason: string[];
  warnings: string[];
  createdAt: string;
  signature: string;
  engine: 'local-rules';
};
export type CalendarEntry = { date: string; outfitId: string };
export type WorkspaceData = {
  version: 1;
  wardrobe: ClothingItem[];
  selectedIds: string[];
  mustWearIds: string[];
  savedOutfits: Outfit[];
  calendar: CalendarEntry[];
  /** Seen system IDs remain recorded after deletion, so deleted clothes do not return. */
  systemCatalogIds?: string[];
};
export type GeneratorRequest = {
  wardrobe: ClothingItem[];
  selectedIds: string[];
  mustWearIds: string[];
  occasion: Occasion;
  style: StylePreference;
  weather: WeatherSnapshot;
  recentSignatures: string[];
  random?: () => number;
};
export interface OutfitGenerator {
  generate(request: GeneratorRequest): Promise<Outfit>;
}
export const categoryLabels: Record<ClothingCategory, string> = {
  top: '上衣',
  bottom: '下身',
  outerwear: '外套',
  dress: '裙子',
  shoes: '鞋子',
  bag: '包包',
  accessory: '配件',
};
export const occasionLabels: Record<Occasion, string> = {
  school: '上學',
  date: '約會',
  party: '派對',
  daily: '日常',
  casual: '休閒',
};
export const styleLabels: Record<Exclude<StylePreference, ''>, string> = {
  'sweet-cool': '甜酷',
  gyaru: '辣妹',
  minimal: '簡約',
  y2k: 'Y2K',
};
