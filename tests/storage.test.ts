import { describe, expect, it } from 'vitest';
import {
  initialWorkspace as createWorkspace,
  loadWorkspace,
  removeClothing,
  removeSavedOutfit,
  safeImage,
  saveWorkspace,
  STORAGE_KEY,
  synchronizeSystemWardrobe,
} from '../src/services/wardrobeStorage';
import { generateOutfit } from '../src/services/outfitGenerator';
import { demoWeather } from '../src/services/weatherService';
import { fixtureWardrobe } from './fixtures/wardrobe';
const initialWorkspace = () => ({
  ...createWorkspace(),
  wardrobe: fixtureWardrobe.map((item) => ({ ...item, tags: [...item.tags] })),
});
class MemoryStorage implements Storage {
  entries = new Map<string, string>();
  get length() {
    return this.entries.size;
  }
  clear() {
    this.entries.clear();
  }
  key(index: number) {
    return [...this.entries.keys()][index] ?? null;
  }
  getItem(key: string) {
    return this.entries.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.entries.set(key, value);
  }
  removeItem(key: string) {
    this.entries.delete(key);
  }
}
describe('local wardrobe persistence', () => {
  it('syncs newly published clothes into an old wardrobe without replacing personal edits', () => {
    const data = initialWorkspace();
    delete data.systemCatalogIds;
    data.wardrobe = data.wardrobe.filter((item) => item.id !== 'white-shirt');
    data.wardrobe[0].name = '我自己改過的衣服';
    data.selectedIds = [data.wardrobe[0].id];
    data.mustWearIds = [data.wardrobe[0].id];
    const added = { ...fixtureWardrobe[0], id: 'new-system-top', name: '新系統上衣' };
    const next = synchronizeSystemWardrobe(data, [...fixtureWardrobe, added]);
    expect(next.wardrobe[0].id).toBe(added.id);
    expect(next.wardrobe.find((item) => item.id === data.wardrobe[0].id)?.name).toBe(
      '我自己改過的衣服',
    );
    expect(next.wardrobe.some((item) => item.id === 'white-shirt')).toBe(false);
    expect(next.selectedIds).toEqual(data.selectedIds);
    expect(next.mustWearIds).toEqual(data.mustWearIds);
    expect(next.savedOutfits).toBe(data.savedOutfits);
    expect(next.calendar).toBe(data.calendar);
  });
  it('does not restore a synced system item after deletion and can receive a later new item', () => {
    const data = initialWorkspace();
    const newItem = { ...fixtureWardrobe[0], id: 'brand-new-system-item' };
    const catalogue = [...fixtureWardrobe, newItem];
    const synced = synchronizeSystemWardrobe(data, catalogue);
    const deleted = removeClothing(synced, newItem.id);
    expect(synchronizeSystemWardrobe(deleted, catalogue)).toBe(deleted);
    expect(
      synchronizeSystemWardrobe(deleted, catalogue).wardrobe.some((item) => item.id === newItem.id),
    ).toBe(false);
    const another = { ...newItem, id: 'next-new-system-item' };
    const updated = synchronizeSystemWardrobe(deleted, [...catalogue, another]);
    expect(updated.wardrobe[0].id).toBe(another.id);
    expect(new Set(updated.wardrobe.map((item) => item.id)).size).toBe(updated.wardrobe.length);
  });
  it('repairs legacy public image URLs while retaining candidates, mandatory clothes and collections', () => {
    const storage = new MemoryStorage();
    const data = initialWorkspace();
    data.wardrobe[0].image = 'public/assets/Fur-lined jacket.jpg';
    data.selectedIds = [data.wardrobe[0].id];
    data.mustWearIds = [data.wardrobe[0].id];
    data.savedOutfits = [
      generateOutfit({
        wardrobe: data.wardrobe,
        selectedIds: data.selectedIds,
        mustWearIds: data.mustWearIds,
        occasion: 'daily',
        style: '',
        weather: demoWeather,
        recentSignatures: [],
      }),
    ];
    saveWorkspace(data, storage);
    const loaded = loadWorkspace(storage);
    expect(loaded.warning).toBe('');
    expect(loaded.data.wardrobe[0].image).toBe('/assets/Furjacket.jpg');
    expect(loaded.data.selectedIds).toEqual(data.selectedIds);
    expect(loaded.data.mustWearIds).toEqual(data.mustWearIds);
    expect(loaded.data.savedOutfits[0].id).toBe(data.savedOutfits[0].id);
    expect(
      loaded.data.savedOutfits[0].itemSnapshots.find((item) => item.id === data.wardrobe[0].id)
        ?.image,
    ).toBe('/assets/Furjacket.jpg');
  });
  it.each(['pink-cardigan.jpg', 'white_top.PNG', 'clothes/silver-skirt.webp'])(
    'preserves a manually registered local image: %s',
    (filename) => {
      const storage = new MemoryStorage();
      const data = initialWorkspace();
      data.wardrobe[0].image = `/assets/${filename}`;
      saveWorkspace(data, storage);
      const loaded = loadWorkspace(storage);
      expect(loaded.warning).toBe('');
      expect(loaded.data.wardrobe[0].image).toBe(`/assets/${filename}`);
    },
  );
  it('does not allow traversal or executable image URLs', () => {
    expect(safeImage('/assets/../secret.svg')).toBe(false);
    expect(safeImage('javascript:alert(1)')).toBe(false);
    expect(safeImage('data:text/html;base64,PHNjcmlwdD4=')).toBe(false);
  });
  it('persists candidates and independent must-wear selections', () => {
    const storage = new MemoryStorage();
    const data = initialWorkspace();
    data.selectedIds = ['white-shirt'];
    data.mustWearIds = ['black-bag'];
    saveWorkspace(data, storage);
    expect(loadWorkspace(storage).data.selectedIds).toEqual(['white-shirt']);
    expect(loadWorkspace(storage).data.mustWearIds).toEqual(['black-bag']);
  });
  it('preserves an intentionally empty wardrobe without reseeding it', () => {
    const storage = new MemoryStorage();
    const data = { ...initialWorkspace(), wardrobe: [] };
    saveWorkspace(data, storage);
    expect(loadWorkspace(storage).data.wardrobe).toEqual([]);
  });
  it('keeps saved image snapshots after wardrobe deletion, and removes obsolete selections', () => {
    const data = initialWorkspace();
    data.selectedIds = ['white-shirt'];
    data.mustWearIds = ['white-shirt'];
    const outfit = generateOutfit({
      wardrobe: data.wardrobe,
      selectedIds: [],
      mustWearIds: ['white-shirt'],
      occasion: 'daily',
      style: '',
      weather: demoWeather,
      recentSignatures: [],
    });
    data.savedOutfits = [outfit];
    const next = removeClothing(data, 'white-shirt');
    expect(next.selectedIds).toEqual([]);
    expect(next.mustWearIds).toEqual([]);
    expect(next.savedOutfits[0].itemSnapshots.some((item) => item.id === 'white-shirt')).toBe(true);
  });
  it('removes related calendar entries when a saved outfit is deleted', () => {
    const data = initialWorkspace();
    data.calendar = [{ date: '2026-12-13', outfitId: 'outfit-1' }];
    expect(removeSavedOutfit(data, 'outfit-1').calendar).toEqual([]);
  });
  it('preserves and backs up malformed original data without claiming success', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, '{broken');
    const loaded = loadWorkspace(storage);
    expect(loaded.warning).not.toBe('');
    expect(storage.getItem(STORAGE_KEY)).toBe('{broken');
    expect(storage.getItem(`${STORAGE_KEY}.backup`)).toBe('{broken');
  });
  it('reports quota failure without changing the stored data', () => {
    const storage = new MemoryStorage();
    saveWorkspace(initialWorkspace(), storage);
    const before = storage.getItem(STORAGE_KEY);
    storage.setItem = () => {
      throw new Error('QuotaExceededError');
    };
    expect(() => saveWorkspace({ ...initialWorkspace(), wardrobe: [] }, storage)).toThrow(
      '尚未保存',
    );
    expect(storage.getItem(STORAGE_KEY)).toBe(before);
  });
});
