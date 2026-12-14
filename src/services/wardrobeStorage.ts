import { demoWardrobe } from '../data/wardrobe';
import { legacySystemIds } from '../data/legacySystemIds';
import type { ClothingItem, Outfit, WorkspaceData } from '../types';
import { isLocalAssetImage, normalizeImageSource } from '../utils/imageSource';
export const STORAGE_KEY = 'clostie.workspace.v1';
const categories = new Set(['top', 'bottom', 'outerwear', 'dress', 'shoes', 'bag', 'accessory']);
const occasions = new Set(['school', 'date', 'party', 'daily', 'casual']);
export const initialWorkspace = (): WorkspaceData => ({
  version: 1,
  wardrobe: demoWardrobe.map((item) => ({ ...item, tags: [...item.tags] })),
  selectedIds: [],
  mustWearIds: [],
  savedOutfits: [],
  calendar: [],
  systemCatalogIds: demoWardrobe.map((item) => item.id),
});
export function synchronizeSystemWardrobe(
  data: WorkspaceData,
  catalogue: ClothingItem[] = demoWardrobe,
): WorkspaceData {
  const previousIds = data.systemCatalogIds ?? legacySystemIds;
  const seen = new Set(previousIds);
  const owned = new Set(data.wardrobe.map((item) => item.id));
  const additions = catalogue
    .filter((item) => {
      if (seen.has(item.id) || owned.has(item.id)) return false;
      owned.add(item.id);
      return true;
    })
    .map((item) => ({ ...item, image: normalizeImageSource(item.image), tags: [...item.tags] }));
  const systemCatalogIds = [...new Set([...previousIds, ...catalogue.map((item) => item.id)])];
  if (
    !additions.length &&
    data.systemCatalogIds &&
    systemCatalogIds.length === data.systemCatalogIds.length
  )
    return data;
  // Newly published system clothes are visible first. Existing edits, uploads,
  // selections, collections and calendar entries are retained without replacement.
  return { ...data, wardrobe: [...additions, ...data.wardrobe], systemCatalogIds };
}
export function safeImage(image: string): boolean {
  return (
    /^art:[a-z-]+$/.test(image) ||
    /^placeholder:(top|bottom|outerwear|dress|shoes|bag|accessory)$/.test(image) ||
    isLocalAssetImage(image) ||
    /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(image) ||
    /^https?:\/\//i.test(image)
  );
}
function isClothing(value: unknown): value is ClothingItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as ClothingItem;
  return (
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    !!item.name.trim() &&
    categories.has(item.category) &&
    typeof item.color === 'string' &&
    typeof item.image === 'string' &&
    safeImage(item.image) &&
    Array.isArray(item.tags) &&
    item.tags.every((tag) => typeof tag === 'string') &&
    typeof item.createdAt === 'string'
  );
}
function isOutfit(value: unknown): value is Outfit {
  if (!value || typeof value !== 'object') return false;
  const item = value as Outfit;
  return (
    typeof item.id === 'string' &&
    occasions.has(item.occasion) &&
    [
      'itemIds',
      'mustWearItemIds',
      'supplementedItemIds',
      'selectedItemIds',
      'reason',
      'warnings',
    ].every(
      (key) =>
        Array.isArray(item[key as keyof Outfit]) &&
        (item[key as keyof Outfit] as unknown[]).every((value) => typeof value === 'string'),
    ) &&
    Array.isArray(item.itemSnapshots) &&
    item.itemSnapshots.every(isClothing) &&
    !!item.weather &&
    Number.isFinite(item.weather.temperatureC) &&
    typeof item.weather.city === 'string' &&
    typeof item.weather.condition === 'string' &&
    ['demo', 'manual', 'open-meteo'].includes(item.weather.source) &&
    typeof item.createdAt === 'string' &&
    typeof item.signature === 'string'
  );
}
export function loadWorkspace(storage: Storage = localStorage): {
  data: WorkspaceData;
  warning: string;
} {
  let raw: string | null = null;
  try {
    raw = storage.getItem(STORAGE_KEY);
    if (!raw) return { data: initialWorkspace(), warning: '' };
    const data = JSON.parse(raw) as WorkspaceData;
    // Repair older public/assets URLs in memory; keep photos, selections and collections.
    const repairImage = (value: unknown) => {
      if (
        value &&
        typeof value === 'object' &&
        'image' in value &&
        typeof value.image === 'string'
      ) {
        value.image = normalizeImageSource(value.image);
      }
    };
    if (data && Array.isArray(data.wardrobe)) data.wardrobe.forEach(repairImage);
    if (data && Array.isArray(data.savedOutfits)) {
      data.savedOutfits.forEach((outfit) => {
        if (outfit && Array.isArray(outfit.itemSnapshots))
          outfit.itemSnapshots.forEach(repairImage);
      });
    }
    if (
      data.version !== 1 ||
      !Array.isArray(data.wardrobe) ||
      !data.wardrobe.every(isClothing) ||
      !Array.isArray(data.savedOutfits) ||
      !data.savedOutfits.every(isOutfit) ||
      !Array.isArray(data.selectedIds) ||
      !Array.isArray(data.mustWearIds) ||
      !Array.isArray(data.calendar)
    )
      throw new Error('Unsupported local data');
    if (new Set(data.wardrobe.map((item) => item.id)).size !== data.wardrobe.length)
      throw new Error('Duplicate wardrobe IDs');
    const owned = new Set(data.wardrobe.map((item) => item.id));
    data.selectedIds = [
      ...new Set(data.selectedIds.filter((id) => typeof id === 'string' && owned.has(id))),
    ];
    data.mustWearIds = [
      ...new Set(data.mustWearIds.filter((id) => typeof id === 'string' && owned.has(id))),
    ];
    const saved = new Set(data.savedOutfits.map((item) => item.id));
    data.calendar = data.calendar.filter(
      (entry) => entry && /^\d{4}-\d{2}-\d{2}$/.test(entry.date) && saved.has(entry.outfitId),
    );
    if (
      data.systemCatalogIds !== undefined &&
      (!Array.isArray(data.systemCatalogIds) ||
        !data.systemCatalogIds.every((id) => typeof id === 'string'))
    )
      throw new Error('Invalid system catalogue IDs');
    return { data: synchronizeSystemWardrobe(data), warning: '' };
  } catch {
    if (raw) {
      try {
        storage.setItem(`${STORAGE_KEY}.backup`, raw);
      } catch {
        /* original entry remains untouched */
      }
    }
    return {
      data: initialWorkspace(),
      warning: '無法讀取先前的本機資料，暫時載入示範衣櫥。原始資料未刪除，並已盡可能備份。',
    };
  }
}
export function saveWorkspace(data: WorkspaceData, storage: Storage = localStorage): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    throw new Error(
      '本機儲存空間不足或瀏覽器禁止儲存，這次變更尚未保存。請減少照片大小或移除不需要的資料後重試。',
    );
  }
}
export function removeClothing(data: WorkspaceData, id: string): WorkspaceData {
  return {
    ...data,
    wardrobe: data.wardrobe.filter((item) => item.id !== id),
    selectedIds: data.selectedIds.filter((value) => value !== id),
    mustWearIds: data.mustWearIds.filter((value) => value !== id),
  };
}
export function removeSavedOutfit(data: WorkspaceData, id: string): WorkspaceData {
  return {
    ...data,
    savedOutfits: data.savedOutfits.filter((item) => item.id !== id),
    calendar: data.calendar.filter((entry) => entry.outfitId !== id),
  };
}
