import { expect, test } from './fixtures';

test('TIDE presents only the selected paper evidence across all public entry points', async ({ page }) => {
  const retired = /\/media\/tide\/sampling\/|\/images\/diffusion\/|\/images\/pipeline\/|\/images\/tide-paper\/overview\.webp|\/images\/tide-results-original\.webp|\/images\/[^?]*robot[^?]*\.webp|\/images\/article-plates\/readback-|\/videos\/tide-(story|concept)/i;
  for (const route of ['/', '/research/', '/research/tide/', '/projects/originmark/', '/resources/']) {
    await page.goto(route);
    const sources = await page.locator('img, source, video, a, meta[property="og:image"]').evaluateAll(nodes =>
      nodes.flatMap(node => ['src','srcset','href','poster','content'].map(key => node.getAttribute(key) ?? '')));
    expect(sources.filter(url => retired.test(url))).toEqual([]);
  }
  await page.goto('/research/tide/#image-comparison');
  const figure = page.locator('#image-comparison');
  await expect(figure.getByRole('button', { name: 'Robot' })).toHaveCount(0);
  await expect(figure.getByRole('group', { name: 'Image prompt' }).getByRole('button')).toHaveCount(4);
  await figure.getByRole('button', { name: 'Guitarist' }).click();
  await expect(figure.getByRole('img', { name: 'TIDE · Guitarist' })).toHaveAttribute('src', /tide-guitar\.webp$/);
  await expect(figure.getByRole('link', {name:'Source paper (PDF)'})).toHaveAttribute('href', /\.pdf$/);
  await expect(page.locator('#trajectory-figure table tbody tr')).toHaveCount(3);
});
