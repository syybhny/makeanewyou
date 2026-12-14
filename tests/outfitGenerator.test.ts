import { describe, expect, it } from 'vitest';
import { fixtureWardrobe as demoWardrobe } from './fixtures/wardrobe';
import { generateOutfit } from '../src/services/outfitGenerator';
import { demoWeather } from '../src/services/weatherService';
import type { GeneratorRequest } from '../src/types';
const request = (extra: Partial<GeneratorRequest> = {}): GeneratorRequest => ({
  wardrobe: demoWardrobe,
  selectedIds: [],
  mustWearIds: [],
  occasion: 'daily',
  style: '',
  weather: demoWeather,
  recentSignatures: [],
  random: () => 0.5,
  ...extra,
});
describe('hybrid wardrobe generator', () => {
  it.each(['school', 'date', 'party', 'daily', 'casual'] as const)(
    'preserves the selected %s occasion and mandatory item',
    (occasion) => {
      const outfit = generateOutfit(request({ occasion, mustWearIds: ['black-bag'] }));
      expect(outfit.occasion).toBe(occasion);
      expect(outfit.itemIds).toContain('black-bag');
      expect(outfit.mustWearItemIds).toEqual(['black-bag']);
    },
  );
  it('never invents clothes and always preserves every mandatory item, including conflicts', () => {
    const must = ['white-shirt', 'black-crop', 'black-pleated', 'black-pencil', 'black-boots'];
    const outfit = generateOutfit(request({ mustWearIds: must }));
    expect(outfit.itemIds).toEqual(expect.arrayContaining(must));
    expect(outfit.itemIds.every((id) => demoWardrobe.some((item) => item.id === id))).toBe(true);
    expect(new Set(outfit.itemIds).size).toBe(outfit.itemIds.length);
    expect(outfit.warnings.some((text) => text.includes('多件上衣'))).toBe(true);
    expect(outfit.warnings.some((text) => text.includes('下身'))).toBe(true);
  });
  it('uses selected candidates first, and identifies supplementation from the full wardrobe', () => {
    const outfit = generateOutfit(request({ selectedIds: ['white-shirt'] }));
    expect(outfit.itemIds).toContain('white-shirt');
    expect(
      outfit.itemIds.some((id) => ['denim-pants', 'black-pencil', 'black-pleated'].includes(id)),
    ).toBe(true);
    expect(outfit.supplementedItemIds).not.toContain('white-shirt');
    expect(outfit.supplementedItemIds.length).toBeGreaterThan(0);
  });
  it('works with zero selected candidates', () => {
    const outfit = generateOutfit(request());
    expect(outfit.itemIds.length).toBeGreaterThanOrEqual(3);
    expect(outfit.supplementedItemIds.length).toBe(outfit.itemIds.length);
  });
  it('avoids a warm outerwear automatically on a hot rainy day', () => {
    const outfit = generateOutfit(
      request({
        weather: {
          ...demoWeather,
          temperatureC: 33,
          condition: '有雨',
          precipitationProbability: 90,
        },
      }),
    );
    expect(outfit.itemIds).not.toContain('leopard-jacket');
    expect(outfit.itemIds).toContain('light-jacket');
    expect(outfit.itemIds).toContain('black-boots');
  });
  it('retains a hot-weather mandatory jacket with an explicit warning', () => {
    const outfit = generateOutfit(
      request({ mustWearIds: ['leopard-jacket'], weather: { ...demoWeather, temperatureC: 34 } }),
    );
    expect(outfit.itemIds).toContain('leopard-jacket');
    expect(outfit.warnings.some((text) => text.includes('厚外套'))).toBe(true);
  });
  it('adds an outerwear in cold weather, and warns when none exists', () => {
    const cold = { ...demoWeather, temperatureC: 9 };
    expect(generateOutfit(request({ weather: cold })).itemIds).toContain('leopard-jacket');
    const outfit = generateOutfit(
      request({
        weather: cold,
        wardrobe: demoWardrobe.filter((item) => item.category !== 'outerwear'),
      }),
    );
    expect(outfit.warnings.some((text) => text.includes('沒有可用外套'))).toBe(true);
  });
  it('keeps a one-piece dress without adding redundant top and bottom', () => {
    const outfit = generateOutfit(request({ mustWearIds: ['black-dress'] }));
    expect(outfit.itemIds).toContain('black-dress');
    expect(
      outfit.itemIds.some((id) =>
        demoWardrobe.some((item) => item.id === id && ['top', 'bottom'].includes(item.category)),
      ),
    ).toBe(false);
  });
  it('treats a skirt as a lower slot rather than a one-piece dress', () => {
    const outfit = generateOutfit(request({ mustWearIds: ['black-pleated'] }));
    expect(
      outfit.itemIds.some((id) =>
        demoWardrobe.some((item) => item.id === id && item.category === 'top'),
      ),
    ).toBe(true);
    expect(outfit.itemIds).not.toContain('black-dress');
  });
  it('generates distinct looks until available combinations are exhausted', () => {
    const recent: string[] = [];
    for (let i = 0; i < 12; i++) {
      const outfit = generateOutfit(request({ recentSignatures: recent }));
      expect(recent).not.toContain(outfit.signature);
      recent.push(outfit.signature);
    }
  });
  it('explains repetition when all clothes are mandatory and no alternative exists', () => {
    const first = generateOutfit(request({ mustWearIds: demoWardrobe.map((item) => item.id) }));
    const next = generateOutfit(
      request({
        mustWearIds: demoWardrobe.map((item) => item.id),
        recentSignatures: [first.signature],
      }),
    );
    expect(next.signature).toBe(first.signature);
    expect(next.warnings.some((text) => text.includes('輪替完'))).toBe(true);
  });
  it('handles an incomplete wardrobe honestly and rejects stale must-wear IDs', () => {
    expect(
      generateOutfit(
        request({ wardrobe: demoWardrobe.filter((item) => item.category === 'bag') }),
      ).warnings.some((text) => text.includes('缺少上衣')),
    ).toBe(true);
    expect(() => generateOutfit(request({ wardrobe: [] }))).toThrow('空的');
    expect(() => generateOutfit(request({ mustWearIds: ['not-owned'] }))).toThrow('不在衣櫥');
  });
  it('does not claim waterproof items when all specified available items lack the tag', () => {
    const outfit = generateOutfit(
      request({
        wardrobe: demoWardrobe.filter((item) => !item.tags.includes('waterproof')),
        weather: { ...demoWeather, condition: '有雨' },
      }),
    );
    expect(outfit.reason.join('')).not.toContain('已搭配衣櫥中標示防水');
    expect(outfit.warnings.join('')).toContain('備傘');
  });
});
