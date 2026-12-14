import type { ClothingCategory, ClothingItem } from '../../src/types';

// Stable test inventory: editing the real system catalogue must not break workflow tests.
const image =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aixsAAAAASUVORK5CYII=';
const item = (
  id: string,
  name: string,
  category: ClothingCategory,
  tags: string[],
): ClothingItem => ({
  id,
  name,
  category,
  tags,
  image,
  color: id.includes('white') ? '白色' : '黑色',
  createdAt: '2026-12-13T00:00:00.000Z',
});
export const fixtureWardrobe: ClothingItem[] = [
  item('white-offshoulder', '白色一字領上衣', 'top', [
    'light',
    'date',
    'casual',
    'sweet-cool',
    'gyaru',
  ]),
  item('black-crop', '黑色緊身短版上衣', 'top', ['light', 'party', 'date', 'gyaru', 'y2k']),
  item('white-shirt', '白色襯衫', 'top', ['light', 'school', 'daily', 'minimal']),
  item('leopard-jacket', '豹紋外套', 'outerwear', ['warm', 'party', 'date', 'gyaru', 'y2k']),
  item('denim-pants', '牛仔寬褲', 'bottom', ['school', 'daily', 'casual', 'y2k']),
  item('black-pencil', '黑色包臀裙', 'dress', ['skirt', 'date', 'party', 'gyaru']),
  item('black-pleated', '黑色百褶短裙', 'dress', ['skirt', 'school', 'date', 'sweet-cool', 'y2k']),
  item('black-boots', '黑色短靴', 'shoes', ['waterproof', 'warm', 'date', 'party', 'gyaru']),
  item('black-bag', '黑色肩背包', 'bag', ['school', 'date', 'party', 'daily', 'casual']),
  item('white-sneakers', '白色休閒鞋', 'shoes', ['light', 'school', 'daily', 'casual', 'minimal']),
  item('light-jacket', '粉色輕薄防風外套', 'outerwear', [
    'light',
    'waterproof',
    'school',
    'casual',
    'sweet-cool',
  ]),
  item('black-dress', '黑色細肩帶洋裝', 'dress', [
    'one-piece',
    'light',
    'date',
    'party',
    'minimal',
  ]),
  item('silver-necklace', '銀色愛心項鍊', 'accessory', ['date', 'party', 'sweet-cool', 'y2k']),
];
