import { expect, test } from '@playwright/test';
import { demoWardrobe } from '../../src/data/wardrobe';
import { homeContent } from '../../src/config/homeContent';
import { normalizeImageSource } from '../../src/utils/imageSource';

test('the editable real catalogue loads its photos and survives a browser reload', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('https://api.open-meteo.com/**', (route) =>
    route.fulfill({ json: { current: { temperature_2m: 24, weather_code: 0 } } }),
  );
  await page.goto('/');
  await expect(page.locator('.hero-copy h1')).toContainText(homeContent.titleLine1);
  await expect(page.locator('.hero-copy h1')).toContainText(
    homeContent.titleLine2 + homeContent.titleHighlight,
  );
  await expect(page).toHaveTitle(`${homeContent.pageTitle}｜CLOSTIE`);
  await expect(page.locator('.wardrobe-grid .clothing-card')).toHaveCount(demoWardrobe.length);
  if (demoWardrobe.length > 4) {
    await page.getByRole('button', { name: `展開全部 ${demoWardrobe.length} 件衣物` }).click();
    await expect(page.locator('.wardrobe-grid')).toHaveCSS('max-height', 'none');
    const last = demoWardrobe[demoWardrobe.length - 1];
    await page.getByTestId(`clothing-${last.id}`).scrollIntoViewIfNeeded();
    await expect(page.getByTestId(`clothing-${last.id}`)).toBeVisible();
  }
  for (const item of demoWardrobe) {
    const source = normalizeImageSource(item.image);
    if (source.startsWith('/assets/')) {
      const response = await page.request.get(source);
      expect(response.ok(), `${item.name}: ${source}`).toBe(true);
      expect(response.headers()['content-type']).toMatch(/^image\//);
    }
  }
  await page.locator('.wardrobe-grid img').evaluateAll((images) => {
    images.forEach((image) => {
      (image as HTMLImageElement).loading = 'eager';
    });
  });
  const photoCount = demoWardrobe.filter(
    (item) => !item.image.startsWith('art:') && !item.image.startsWith('placeholder:'),
  ).length;
  await expect(page.locator('.wardrobe-grid img')).toHaveCount(photoCount);
  await expect
    .poll(() =>
      page
        .locator('.wardrobe-grid img')
        .evaluateAll((images) =>
          images.every(
            (image) =>
              (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0,
          ),
        ),
    )
    .toBe(true);
  await expect(page.locator('.wardrobe-grid .image-fallback')).toHaveCount(0);
  if (demoWardrobe.length) {
    await page
      .getByTestId(`clothing-${demoWardrobe[0].id}`)
      .getByRole('button', { name: `候選衣物：${demoWardrobe[0].name}`, exact: true })
      .click();
    await page.reload();
    await expect(page.getByTestId('selected-count')).toHaveText('1');
    await expect(page.getByText(/無法讀取先前的本機資料/)).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test('an existing old browser receives new system clothes without losing its own uploads or saved looks', async ({
  page,
}) => {
  const legacy = {
    id: 'personal-upload',
    name: '我的自訂上衣',
    category: 'top',
    color: '白色',
    image: 'placeholder:top',
    tags: [],
    createdAt: '2026-12-13T00:00:00.000Z',
  };
  await page.addInitScript((item) => {
    if (!localStorage.getItem('clostie.workspace.v1'))
      localStorage.setItem(
        'clostie.workspace.v1',
        JSON.stringify({
          version: 1,
          wardrobe: [item],
          selectedIds: [item.id],
          mustWearIds: [item.id],
          savedOutfits: [],
          calendar: [],
        }),
      );
  }, legacy);
  await page.route('https://api.open-meteo.com/**', (route) =>
    route.fulfill({ json: { current: { temperature_2m: 24, weather_code: 0 } } }),
  );
  await page.goto('/');
  for (const id of [
    'adidasjacket',
    'longskirt',
    'redlaceshirt',
    'longsleeve',
    'whiteshirt',
    'whitetop',
    'stripetop',
    'miumiubag',
  ]) {
    if (demoWardrobe.some((item) => item.id === id))
      await expect(page.getByTestId(`clothing-${id}`)).toHaveCount(1);
  }
  await expect(page.getByTestId('clothing-personal-upload')).toHaveCount(1);
  await expect(page.getByTestId('selected-count')).toHaveText('1');
  await expect(page.getByTestId('must-count')).toHaveText('1');
  await page.getByRole('button', { name: '取消必穿：我的自訂上衣' }).click();
  await page.reload();
  await expect(page.getByTestId('must-count')).toHaveText('0');
  await expect(page.getByTestId('clothing-personal-upload')).toHaveCount(1);
  const total = await page.locator('.wardrobe-grid .clothing-card').count();
  await page.reload();
  await expect(page.locator('.wardrobe-grid .clothing-card')).toHaveCount(total);
});
