import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/data/wardrobe', () => ({ demoWardrobe: [] }));
vi.mock('../src/config/homeContent', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../src/config/homeContent')>()),
  homeContent: {
    pageTitle: '手動設定的分頁標題',
    titleLine1: '這是我自己改的標題，',
    titleLine2: '我的衣櫥',
    titleHighlight: '我的風格。',
    subtitle: '自訂副標題 <script>不能執行</script>',
    buttonLabel: '開始我的新搭配',
    kicker: 'MY CLOSET',
  },
}));
import { HeroSection } from '../src/components/HeroSection';

describe('editable homepage', () => {
  it('uses configured text and renders safely even when the system wardrobe is empty', () => {
    const html = renderToStaticMarkup(createElement(HeroSection, { onStart: () => {} }));
    expect(html).toContain('這是我自己改的標題，');
    expect(html).toContain('我的衣櫥');
    expect(html).toContain('<em>我的風格。</em>');
    expect(html).toContain('開始我的新搭配');
    expect(html).toContain('&lt;script&gt;不能執行&lt;/script&gt;');
    expect(html).not.toContain('<script>不能執行</script>');
  });
});
