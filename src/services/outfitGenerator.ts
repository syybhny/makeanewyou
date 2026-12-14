import { categoryLabels, occasionLabels, styleLabels } from '../types';
import type { ClothingItem, GeneratorRequest, Outfit, OutfitGenerator } from '../types';

const isOnePiece = (item: ClothingItem) =>
  item.category === 'dress' && item.tags.includes('one-piece');
const isLower = (item: ClothingItem) =>
  item.category === 'bottom' || (item.category === 'dress' && !isOnePiece(item));
export const outfitSignature = (ids: string[]) => [...new Set(ids)].sort().join('|');
export const isRainy = (weather: GeneratorRequest['weather']) =>
  (weather.precipitationProbability ?? 0) >= 50 ||
  (weather.precipitationMm ?? 0) > 0 ||
  /雨|雪/.test(weather.condition);

/** Local hybrid mode. A backend implementation can implement OutfitGenerator
 *  later; a remote response must still be validated against owned/must-wear IDs. */
export function generateOutfit(request: GeneratorRequest): Outfit {
  const { wardrobe, occasion, style, weather, recentSignatures } = request;
  if (!wardrobe.length) throw new Error('衣櫥還是空的，先新增一件衣物再開始搭配。');
  const uniqueWardrobe = [...new Map(wardrobe.map((item) => [item.id, item])).values()];
  const owned = new Set(uniqueWardrobe.map((item) => item.id));
  const missingMust = request.mustWearIds.filter((id) => !owned.has(id));
  if (missingMust.length) throw new Error('有指定必穿單品已不在衣櫥，請先重新確認指定單品。');
  const mustIds = new Set(request.mustWearIds);
  const selectedIds = new Set(request.selectedIds.filter((id) => owned.has(id)));
  const must = uniqueWardrobe.filter((item) => mustIds.has(item.id));
  const hot = weather.temperatureC >= 28;
  const cold = weather.temperatureC < 20;
  const rainy = isRainy(weather);
  const hasWarmCoat = uniqueWardrobe.some(
    (item) => item.category === 'outerwear' && item.tags.includes('warm'),
  );
  const random = request.random ?? Math.random;
  const jitter = new Map(uniqueWardrobe.map((item) => [item.id, random() * 4]));
  const score = (item: ClothingItem) =>
    (selectedIds.has(item.id) ? 45 : 0) +
    (item.tags.includes(occasion) ? 10 : 0) +
    (style && item.tags.includes(style) ? 9 : 0) +
    (hot && item.tags.includes('light') ? 10 : 0) +
    (cold && item.tags.includes('warm') ? 14 : 0) +
    (rainy && item.tags.includes('waterproof') ? 25 : 0) +
    (item.color === '黑色' || item.color === '白色' ? 2 : 0) +
    (jitter.get(item.id) ?? 0);
  const pool = (filter: (item: ClothingItem) => boolean) =>
    uniqueWardrobe
      .filter((item) => !mustIds.has(item.id) && filter(item))
      .sort((a, b) => score(b) - score(a))
      .slice(0, 12);
  const hasTop = must.some((item) => item.category === 'top');
  const hasLower = must.some(isLower);
  const hasDress = must.some(isOnePiece);
  let bases: ClothingItem[][] = [];
  if (hasDress) bases = [must];
  else {
    const tops: (ClothingItem | undefined)[] = hasTop
      ? [undefined]
      : pool((item) => item.category === 'top');
    const lowers: (ClothingItem | undefined)[] = hasLower ? [undefined] : pool(isLower);
    for (const top of tops.length ? tops : [undefined]) {
      for (const lower of lowers.length ? lowers : [undefined])
        bases.push([...must, ...[top, lower].filter((item): item is ClothingItem => !!item)]);
    }
    if (!hasTop && !hasLower) for (const dress of pool(isOnePiece)) bases.push([...must, dress]);
  }
  let combinations = bases;
  const slots: (ClothingItem | undefined)[][] = [];
  for (const category of ['outerwear', 'shoes', 'bag', 'accessory'] as const) {
    if (must.some((item) => item.category === category)) continue;
    let options: (ClothingItem | undefined)[] = pool(
      (item) =>
        item.category === category &&
        !(category === 'outerwear' && hot && item.tags.includes('warm')) &&
        !(
          category === 'outerwear' &&
          weather.temperatureC < 14 &&
          hasWarmCoat &&
          !item.tags.includes('warm')
        ),
    );
    if (category === 'outerwear') {
      if (!(cold || rainy)) options = [undefined];
    } else if (category === 'accessory' && occasion !== 'party' && !style) options = [undefined];
    slots.push(options.length ? options : [undefined]);
  }
  // Bounded beam avoids a combinatorial explosion in larger wardrobes.
  for (const options of slots) {
    combinations = combinations
      .flatMap((items) => options.map((item) => (item ? [...items, item] : items)))
      .sort(
        (a, b) =>
          b.reduce((sum, item) => sum + score(item), 0) -
          a.reduce((sum, item) => sum + score(item), 0),
      )
      .slice(0, 2048);
  }
  const sorted = combinations
    .map((items) => ({
      items,
      signature: outfitSignature(items.map((item) => item.id)),
      score: items.reduce((sum, item) => sum + score(item), 0),
    }))
    .sort((a, b) => b.score - a.score);
  const chosen =
    sorted.find((candidate) => !recentSignatures.includes(candidate.signature)) ?? sorted[0];
  const items = chosen.items;
  const warnings: string[] = [];
  for (const category of ['top', 'outerwear', 'shoes', 'bag'] as const) {
    if (must.filter((item) => item.category === category).length > 1)
      warnings.push(`你指定了多件${categoryLabels[category]}；已全部保留，請確認是否一起穿著。`);
  }
  if (must.filter(isLower).length > 1)
    warnings.push('你指定了多件下身／裙子；已全部保留，可調整為單一主搭下身。');
  if (hasDress && (hasTop || hasLower || must.filter(isOnePiece).length > 1))
    warnings.push('洋裝與其他指定衣物有類別重疊；所有必穿單品皆已保留。');
  if (
    !items.some(isOnePiece) &&
    (!items.some((item) => item.category === 'top') || !items.some(isLower))
  )
    warnings.push('衣櫥缺少上衣或下身，目前先保留可用單品；新增衣物後可補齊整套。');
  if (cold && !items.some((item) => item.category === 'outerwear'))
    warnings.push('今天偏涼，但衣櫥沒有可用外套；請留意保暖。');
  if (weather.temperatureC < 14 && !items.some((item) => item.tags.includes('warm')))
    warnings.push('今日低溫，這套尚無標示保暖的單品，請留意加強保暖。');
  if (hot && must.some((item) => item.category === 'outerwear' && item.tags.includes('warm')))
    warnings.push('天氣炎熱；指定的厚外套仍已保留，建議斟酌穿著。');
  if (rainy && !items.some((item) => item.tags.includes('waterproof')))
    warnings.push('預期有雨；衣櫥尚無標示防水的單品，外出請備傘。');
  if (recentSignatures.includes(chosen.signature))
    warnings.push('目前可用的組合已輪替完；新增衣物或調整必穿，可增加不同搭配。');
  const supplementedItemIds = items
    .filter((item) => !mustIds.has(item.id) && !selectedIds.has(item.id))
    .map((item) => item.id);
  const reason = [
    `${occasionLabels[occasion]}場合${style ? ` × ${styleLabels[style]}` : ''}，以你衣櫥現有的單品搭配。`,
    ...(must.length ? [`完整保留 ${must.length} 件指定必穿單品。`] : []),
    ...(selectedIds.size
      ? [
          supplementedItemIds.length
            ? `優先使用候選衣物，並從衣櫥補搭 ${supplementedItemIds.length} 件。`
            : '這套搭配由候選與指定衣物組成。',
        ]
      : ['未限制候選衣物，由整個衣櫥挑選適合的組合。']),
    hot
      ? '今日炎熱，自動搭配避開厚重外套，以輕薄比例為主。'
      : cold
        ? '今日偏涼，優先加入外套，保留層次與保暖性。'
        : '今日溫度適中，讓主搭單品成為焦點。',
    ...(rainy
      ? [
          items.some((item) => item.tags.includes('waterproof'))
            ? '有降雨可能，已搭配衣櫥中標示防水的鞋或外套。'
            : '有降雨可能，請留意防水與備傘。',
        ]
      : []),
  ];
  return {
    id: crypto.randomUUID(),
    occasion,
    style,
    itemIds: items.map((item) => item.id),
    mustWearItemIds: [...mustIds],
    selectedItemIds: [...selectedIds],
    supplementedItemIds,
    itemSnapshots: items.map((item) => ({ ...item })),
    weather: { ...weather },
    reason,
    warnings,
    createdAt: new Date().toISOString(),
    signature: chosen.signature,
    engine: 'local-rules',
  };
}
export const localOutfitGenerator: OutfitGenerator = {
  generate: async (request) => generateOutfit(request),
};
