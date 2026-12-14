import { expect, test } from '@playwright/test';
import { fixtureWardrobe } from '../fixtures/wardrobe';
import { demoWardrobe } from '../../src/data/wardrobe';
const weatherData = (temp = 24, rain = 5) => ({
  current: {
    temperature_2m: temp,
    apparent_temperature: temp,
    weather_code: rain > 50 ? 61 : 0,
    precipitation: 0,
    time: '2026-12-13T12:00',
  },
  daily: { precipitation_probability_max: [rain] },
});
test.beforeEach(async ({ page }) => {
  await page.addInitScript(
    ({ wardrobe, systemCatalogIds }) => {
      if (!localStorage.getItem('clostie.workspace.v1')) {
        localStorage.setItem(
          'clostie.workspace.v1',
          JSON.stringify({
            version: 1,
            wardrobe,
            selectedIds: [],
            mustWearIds: [],
            savedOutfits: [],
            calendar: [],
            systemCatalogIds,
          }),
        );
      }
    },
    { wardrobe: fixtureWardrobe, systemCatalogIds: demoWardrobe.map((item) => item.id) },
  );
  await page.route('https://api.open-meteo.com/**', (route) =>
    route.fulfill({ json: weatherData() }),
  );
  await page.route('https://geocoding-api.open-meteo.com/**', (route) =>
    route.fulfill({
      json: { results: [{ name: '京都', latitude: 35, longitude: 135.7, country: '日本' }] },
    }),
  );
  await page.goto('/');
  await expect(page.getByTestId('weather-status')).toContainText('Open-Meteo');
});
test('candidate toggling, mandatory preservation, all five occasions and genuinely new results', async ({
  page,
}) => {
  const shirt = page.getByTestId('clothing-white-shirt');
  await shirt.getByRole('button', { name: '候選衣物：白色襯衫' }).click();
  await expect(page.getByTestId('selected-count')).toHaveText('1');
  await shirt.getByRole('button', { name: '候選衣物：白色襯衫' }).click();
  await expect(page.getByTestId('selected-count')).toHaveText('0');
  await shirt.getByRole('button', { name: '設為必穿：白色襯衫' }).click();
  await expect(page.getByTestId('must-count')).toHaveText('1');
  for (const occasion of ['上學', '約會', '派對', '日常', '休閒']) {
    await page.getByRole('button', { name: occasion, exact: true }).click();
    await expect(page.getByRole('button', { name: occasion, exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  }
  await page.getByRole('button', { name: '生成我的專屬穿搭', exact: true }).click();
  const result = page.getByTestId('outfit-result');
  await expect(result.locator('[data-item-id="white-shirt"]')).toBeVisible();
  await expect(result).toContainText('指定必穿');
  const first = await result.locator('[data-item-id]').evaluateAll((elements) =>
    elements
      .map((el) => el.getAttribute('data-item-id'))
      .sort()
      .join('|'),
  );
  await result.getByRole('button', { name: '再生成一套' }).click();
  const second = await result.locator('[data-item-id]').evaluateAll((elements) =>
    elements
      .map((el) => el.getAttribute('data-item-id'))
      .sort()
      .join('|'),
  );
  expect(second).not.toBe(first);
  await expect(result.locator('[data-item-id="white-shirt"]')).toBeVisible();
});
test('saving, refreshing, planning a calendar day, and deleting a saved outfit', async ({
  page,
}) => {
  const plannedDate =
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Taipei',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
      .format(new Date())
      .slice(0, 7) + '-20';
  await page.getByRole('button', { name: '生成我的專屬穿搭', exact: true }).click();
  await page.getByTestId('outfit-result').getByRole('button', { name: '收藏這套' }).click();
  await page.getByRole('link', { name: '收藏穿搭 1', exact: true }).click();
  await expect(page.getByTestId('outfit-result')).toHaveCount(1);
  await page.reload();
  await expect(page.getByTestId('outfit-result')).toHaveCount(1);
  await page.getByRole('button', { name: '安排穿搭', exact: true }).click();
  await page.getByLabel('安排日期', { exact: true }).fill(plannedDate);
  await page.getByRole('button', { name: '儲存安排' }).click();
  await expect(page.locator('.modal')).toHaveCount(0);
  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('clostie.workspace.v1')!),
  );
  expect(stored.calendar[0].date).toBe(plannedDate);
  await page.getByRole('link', { name: '穿搭日曆', exact: true }).click();
  await expect(page.locator('.has-outfit')).toHaveCount(1);
  const currentMonth = await page.locator('.calendar-toolbar h2').textContent();
  await page.getByRole('button', { name: '下一個月' }).click();
  await expect(page.locator('.calendar-toolbar h2')).not.toHaveText(currentMonth!);
  await page.getByRole('button', { name: '上一個月' }).click();
  await page.getByRole('link', { name: '收藏穿搭 1', exact: true }).click();
  await page.getByRole('button', { name: '刪除收藏' }).click();
  await page.getByRole('button', { name: '確認刪除', exact: true }).click();
  await expect(page.getByTestId('outfit-result')).toHaveCount(0);
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('clostie.workspace.v1')!).calendar),
  ).toEqual([]);
});
test('add/edit/delete clothes and an uploaded photo survive reload', async ({ page }) => {
  await page.getByRole('link', { name: '我的衣櫥', exact: true }).click();
  await page.getByRole('button', { name: '新增衣物', exact: true }).click();
  await page.getByLabel('上傳衣物圖片').setInputFiles({
    name: 'garment.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aixsAAAAASUVORK5CYII=',
      'base64',
    ),
  });
  await page.getByLabel('衣物名稱', { exact: true }).fill('測試粉色外套');
  await page.getByRole('dialog').getByLabel('衣物分類', { exact: true }).selectOption('outerwear');
  await page.getByLabel('衣物顏色', { exact: true }).selectOption('粉色');
  await page.getByRole('button', { name: '加入我的衣櫥' }).click();
  await expect(page.locator('.modal')).toHaveCount(0);
  await page.reload();
  const uploaded = page.locator('.clothing-card').filter({ hasText: '測試粉色外套' });
  await expect(uploaded).toBeVisible();
  expect(await uploaded.locator('img').getAttribute('src')).toMatch(/^data:image\//);
  await uploaded.getByRole('button', { name: '編輯：測試粉色外套' }).click();
  await page.getByLabel('衣物名稱', { exact: true }).fill('重新命名外套');
  await page.getByRole('button', { name: '儲存修改' }).click();
  await expect(page.locator('.modal')).toHaveCount(0);
  const edited = page.locator('.clothing-card').filter({ hasText: '重新命名外套' });
  await edited.getByRole('button', { name: '刪除：重新命名外套' }).click();
  await page.getByRole('button', { name: '確認刪除', exact: true }).click();
  await expect(edited).toHaveCount(0);
});
test('weather failure, denied location and explicit manual fallback affect generated outfits', async ({
  page,
}) => {
  await page.route('https://api.open-meteo.com/**', (route) =>
    route.fulfill({ status: 503, body: '{}' }),
  );
  await page.getByLabel('選擇天氣城市').selectOption({ label: '高雄市' });
  await expect(page.getByTestId('weather-status')).toContainText('預設天氣');
  await expect(page.getByLabel('手動天氣地區')).toHaveValue('高雄市');
  await expect(page.getByTestId('weather-status')).not.toContainText('Open-Meteo');
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (_success: unknown, error: (value: { code: number }) => void) =>
          error({ code: 1 }),
      },
    }),
  );
  await page.getByRole('button', { name: '使用我的位置', exact: true }).click();
  await expect(page.getByText(/定位權限未開啟/)).toBeVisible();
  await page.getByLabel('手動溫度').fill('9');
  await page.getByLabel('手動天氣狀態').selectOption('有雨');
  await page.getByLabel('手動降雨機率').fill('80');
  await page.getByRole('button', { name: '套用手動天氣' }).click();
  await expect(page.getByTestId('weather-status')).toContainText('手動天氣');
  await page.getByRole('button', { name: '生成我的專屬穿搭', exact: true }).click();
  const result = page.getByTestId('outfit-result');
  await expect(result.locator('[data-item-id="leopard-jacket"]')).toBeVisible();
  await expect(result).toContainText('9°C');
  await expect(result).toContainText('手動天氣');
  await page.getByLabel('手動溫度').fill('33');
  await page.getByRole('button', { name: '套用手動天氣' }).click();
  await result.getByRole('button', { name: '再生成一套' }).click();
  await expect(result.locator('[data-item-id="leopard-jacket"]')).toHaveCount(0);
});
test('city search returns an actual selectable result', async ({ page }) => {
  await page.getByLabel('搜尋其他城市').fill('Kyoto');
  await page.getByRole('button', { name: '搜尋城市', exact: true }).click();
  await page.getByRole('button', { name: '京都 日本' }).click();
  await expect(page.locator('.weather-city')).toContainText('京都');
  await expect(page.getByTestId('weather-status')).toContainText('Open-Meteo');
});
test('responsive navigation and all routed pages work on mobile without overflow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.getByRole('button', { name: '開啟導覽選單' }).click();
  await page.getByRole('link', { name: '我的衣櫥', exact: true }).click();
  await expect(page.getByRole('heading', { name: '每一件，都有新的可能。' })).toBeVisible();
  await expect(page.locator('#main-nav')).not.toHaveClass(/show/);
  for (const route of ['home', 'wardrobe', 'saved', 'calendar', 'privacy', 'terms', 'contact']) {
    await page.goto(`/#/${route}`);
    const dimensions = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      width: innerWidth,
    }));
    expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.width);
  }
  await page.goto('/');
  await page.getByRole('button', { name: '候選衣物與指定必穿有什麼不同？' }).click();
  await expect(page.locator('#faq-0')).toHaveClass(/show/);
  expect(errors).toEqual([]);
});
test('filters, search, required-first sorting and selection reset are functional', async ({
  page,
}) => {
  await page
    .getByRole('group', { name: '衣物分類' })
    .getByRole('button', { name: '上衣', exact: true })
    .click();
  await expect(page.locator('.wardrobe-grid .clothing-card')).toHaveCount(3);
  await page.getByLabel('搜尋衣物').fill('黑色');
  await expect(page.locator('.wardrobe-grid .clothing-card')).toHaveCount(1);
  await page.getByLabel('搜尋衣物').fill('');
  await page.getByRole('button', { name: '設為必穿：白色襯衫' }).click();
  await page.getByLabel('衣物排序').selectOption('must');
  await expect(page.locator('.wardrobe-grid .clothing-card').first()).toHaveAttribute(
    'data-testid',
    'clothing-white-shirt',
  );
  await page.getByRole('button', { name: '選取本頁候選', exact: true }).click();
  await expect(page.getByTestId('selected-count')).toHaveText('3');
  await page.getByRole('button', { name: '清除選取與必穿' }).click();
  await expect(page.getByTestId('selected-count')).toHaveText('0');
  await expect(page.getByTestId('must-count')).toHaveText('0');
});
test('deleted mandatory clothes remain in historical collections but cannot enter a new similar look', async ({
  page,
}) => {
  await page.getByRole('button', { name: '設為必穿：白色襯衫' }).click();
  await page.getByRole('button', { name: '生成我的專屬穿搭', exact: true }).click();
  await page.getByTestId('outfit-result').getByRole('button', { name: '收藏這套' }).click();
  await page.getByRole('link', { name: '我的衣櫥', exact: true }).click();
  await page.getByRole('button', { name: '刪除：白色襯衫' }).click();
  await page.getByRole('button', { name: '確認刪除', exact: true }).click();
  await expect(page.locator('.modal')).toHaveCount(0);
  await page.getByRole('link', { name: '收藏穿搭 1', exact: true }).click();
  await expect(page.getByTestId('outfit-result')).toContainText('已移出衣櫥');
  await page.getByRole('button', { name: '生成相似搭配' }).click();
  await expect(page.getByTestId('must-count')).toHaveText('0');
  await expect(
    page.getByTestId('outfit-result').locator('[data-item-id="white-shirt"]'),
  ).toHaveCount(0);
});
test('a late weather response cannot replace a manually applied forecast', async ({ page }) => {
  let release!: () => void;
  let finished!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const handled = new Promise<void>((resolve) => {
    finished = resolve;
  });
  await page.route('https://api.open-meteo.com/**', async (route) => {
    await gate;
    try {
      await route.fulfill({ json: weatherData(33) });
    } catch {
      /* the manual action intentionally aborts this request */
    } finally {
      finished();
    }
  });
  await page.getByLabel('選擇天氣城市').selectOption({ label: '高雄市' });
  await expect(page.getByTestId('weather-status')).toContainText('正在取得');
  await page.getByRole('button', { name: '手動設定天氣', exact: true }).click();
  await page.getByLabel('手動溫度').fill('9');
  await page.getByRole('button', { name: '套用手動天氣' }).click();
  release();
  await handled;
  await expect(page.getByTestId('weather-status')).toContainText('手動天氣');
  await expect(page.getByTestId('weather-temperature')).toContainText('9');
});
