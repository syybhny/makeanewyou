import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { demoWardrobe } from '../src/data/wardrobe';
import { safeImage } from '../src/services/wardrobeStorage';
import {
  isLocalAssetImage,
  normalizeImageSource,
  resolveImageSource,
} from '../src/utils/imageSource';

describe('editable system wardrobe', () => {
  it('matches GitHub Pages filenames when macOS uses decomposed accented characters', () => {
    expect(normalizeImageSource('/assets/Pull e\u0301paules de\u0301nude\u0301es.jpg')).toBe(
      '/assets/Pull épaules dénudées.jpg',
    );
    expect(
      resolveImageSource('/assets/Pull e\u0301paules de\u0301nude\u0301es.jpg', '/makeanewyou/'),
    ).toBe('/makeanewyou/assets/Pull épaules dénudées.jpg');
  });
  it('resolves photos under the GitHub Pages directory while preserving stored paths', () => {
    expect(resolveImageSource('public/assets/Fur-lined jacket.jpg', '/makeanewyou/')).toBe(
      '/makeanewyou/assets/Furjacket.jpg',
    );
    expect(resolveImageSource('/assets/波點髮箍.jpg', '/makeanewyou/')).toBe(
      '/makeanewyou/assets/波點髮箍.jpg',
    );
    expect(resolveImageSource('/assets/bow.svg', '/')).toBe('/assets/bow.svg');
    for (const source of [
      'placeholder:top',
      'art:leopard',
      'data:image/png;base64,abc',
      'https://example.com/photo.jpg',
    ])
      expect(resolveImageSource(source, '/makeanewyou/')).toBe(source);
  });
  it('supports category placeholders without depending on removable photo files', () => {
    for (const category of ['top', 'bottom', 'outerwear', 'dress', 'shoes', 'bag', 'accessory']) {
      expect(safeImage(`placeholder:${category}`)).toBe(true);
    }
  });
  it('contains unique IDs and valid, existing local image files', () => {
    expect(new Set(demoWardrobe.map((item) => item.id)).size).toBe(demoWardrobe.length);
    for (const item of demoWardrobe) {
      expect(safeImage(item.image), `${item.name}: ${item.image}`).toBe(true);
      if (isLocalAssetImage(item.image)) {
        expect(
          existsSync(resolve('public', normalizeImageSource(item.image).slice(1))),
          item.image,
        ).toBe(true);
      }
    }
  });
  it.each([
    '/assets/Pull épaules dénudées.jpg',
    '/assets/波點髮箍.jpg',
    '/assets/<3 juicy couture bag <3.jpg',
    'public/assets/Fur-lined jacket.jpg',
    '/assets/Puma%20Speedcat%20OG.jpg',
  ])('accepts existing filename conventions: %s', (image) => {
    expect(safeImage(image)).toBe(true);
  });
  it.each([
    '/assets/%2e%2e/secret.svg',
    '/assets/foo%5cbar.jpg',
    '/assets/foo.jpg?file=secret',
    '/assets/%00foo.jpg',
  ])('still rejects unsafe asset paths: %s', (image) => {
    expect(safeImage(image)).toBe(false);
  });
});
