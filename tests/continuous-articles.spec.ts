import { techPosts } from '../src/lib/tech-posts';
import { test, expect } from './fixtures';
import { papers, projects } from '../src/lib/content';
import { projectHeaders } from '../src/lib/project-chapters';

for (const language of ['en', 'zh'] as const) {
  test(`all six articles read continuously in ${language}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const renderErrors: string[] = [];
    page.on('pageerror', error => renderErrors.push(error.message));
    await page.addInitScript(lang => localStorage.setItem('homepage-language', lang), language);
    for (const entry of [...papers, ...projects]) {
      const paper = 'abstract' in entry;
      await page.goto(`/${paper ? 'research' : 'projects'}/${entry.slug}/`);
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      const article = page.locator(paper ? '.editorial-paper' : '.project-detail');
      await expect(article.locator('details, [data-slot="accordion"]')).toHaveCount(0);

      if (paper) {
        const order = ['h1', '.tide-byline', '.paper-affiliation-trigger', '.tide-paper-actions', ...(entry.slug === 'tide' ? ['#paper-feature'] : []), '#abstract', '#overview', '#method', '#verification', '#citation'];
        await expect(article.locator('#key-results, #technical-notes')).toHaveCount(0);
        await expect(article.locator('#paper-feature')).toHaveCount(entry.slug === 'tide' ? 1 : 0);
        let previous = -1;
        for (const selector of order) {
          const node = article.locator(selector);
          await expect(node).toBeVisible();
          const position = await node.evaluate(el => Array.from(el.closest('article')!.querySelectorAll('*')).indexOf(el));
          expect(position, entry.shortTitle + ' ' + selector).toBeGreaterThan(previous);
          previous = position;
        }
        await expect(article.locator('#abstract p[lang="en"]')).toHaveText(entry.abstract);
        await expect(article.locator('.tide-paper-actions .tide-venue')).toBeVisible();
        const affiliations = article.locator('.paper-affiliation-trigger');
        await expect(affiliations).toHaveAttribute('aria-expanded', 'false');
        await expect(article.locator('.tide-affiliations')).toBeHidden();
        await affiliations.click();
        await expect(affiliations).toHaveAttribute('aria-expanded', 'true');
        await expect(article.locator('.tide-affiliations')).toBeVisible();
        await affiliations.click();
        await expect(article.locator('.tide-affiliations')).toBeHidden();
      } else {
        const sections = article.locator('.case-section');
        expect(await sections.evaluateAll(nodes => nodes.map(node => node.id))).toEqual(['preview', 'architecture', 'implementation', 'decisions']);
        await expect(article.locator('.project-spec-strip > div')).toHaveCount(4);
        await expect(article.locator('.project-spec-strip dd')).toHaveText([String(entry.year), ...projectHeaders[entry.slug].specs.map(spec => spec[language])], { useInnerText: true });
        await expect(article.locator('.project-spec-strip + #preview .project-demo')).toBeVisible();
        await expect(article.locator('#decisions .case-decision')).toHaveCount(4);
        await expect(article.locator('.case-flow [data-case-step]')).toHaveCount(3);
        await expect(article.locator('.ed-figure .ed-svg')).toHaveCount(2);
        await expect(article.locator('.code-design')).toHaveCount(2);
        for (const button of await article.locator('.code-design button').all()) await expect(button).toBeVisible();
        const branches = article.locator('.case-chapter .tree-branch a');
        const expected = techPosts.filter(post => post.projectSlug === entry.slug).map(post => '/writing/' + post.slug + '/');
        if (entry.slug === 'originmark') expected.push('/research/tide/');
        expect((await branches.evaluateAll(links => links.map(link => link.getAttribute('href')))).sort()).toEqual(expected.sort());
        for (const section of await sections.all()) {
          await expect(section.getByRole('heading', { level: 2 })).toBeVisible();
        }
      }
    }
    expect(renderErrors).toEqual([]);
  });
}

test('SASBO distinguishes coordinate counts from attack success rates', async ({ page }) => {
  await page.goto('/research/sasbo/');
  const figure = page.locator('.sparse-count-figure');
  await expect(figure.locator('figcaption')).toContainText('100% success');
  const table = figure.getByRole('table', { name: /Tables 1 and 3/ });
  await expect(table.getByRole('row', { name: /SASBO/ })).toContainText('14.88');
  await expect(table.getByRole('row', { name: /SparseFool/ })).toContainText('—');
  await expect(table.locator('tbody')).not.toContainText('%');
});

test('TIDE’s article and prior links reach the same write and verification story', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/research/tide/#timing-study');
  const process = page.locator('#trajectory-figure');
  await expect(process.getByRole('button', { name: 'Layout (T → τ)' })).toHaveAttribute('aria-pressed', 'true');
  for (const name of ['Fourier write (τ)', 'Orthogonal guidance', 'Partial inversion']) {
    const phase = process.getByRole('button', { name, exact: true });
    await phase.click();
    await expect(phase).toHaveAttribute('aria-pressed', 'true');
  }
  await process.getByRole('slider', { name: /Adjust angle/ }).fill('84');
  await expect(process.locator('.ed-readout')).toHaveText('cₜ = 0.10 · ⊥ = 0.99');
  await process.getByRole('button', { name: 'Read back' }).click();
  await expect(process.getByRole('button', { name: 'Partial inversion' })).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth - root.clientWidth;
  })).toBeLessThanOrEqual(1);
  await process.getByRole('button', { name: 'Generate' }).click();
  await expect(process.getByRole('button', { name: /Orthogonal guidance/ })).toHaveAttribute('aria-pressed', 'true');
  const sections = page.getByRole('navigation', { name: 'Paper sections' });
  await sections.getByRole('button').click();
  await page.getByRole('menuitem', { name: 'Empirical Verification & Scope' }).click();
  await expect(page).toHaveURL(/#verification$/);
  await expect(page.locator('#verification').getByRole('group', { name: 'Image edit' })).toBeVisible();
  await page.goto('/research/tide/#timing');
  await expect(page.locator('#timing')).toBeInViewport();
});

test('SASBO pairs the two gates for one uniform draw', async ({ page }) => {
  await page.goto('/research/sasbo/#mask-figure');
  const figure = page.locator('#mask-figure');
  const draw = figure.getByRole('slider', { name: 'Shared uniform draw u' });
  const probability = figure.getByRole('slider', { name: 'Selection probability p' });
  const readout = figure.locator('.ed-toolbar .ed-readout');
  await expect(readout).toContainText('M⁻ = 1 · M⁺ = 0');
  await draw.fill('0.86');
  await expect(readout).toContainText('M⁻ = 0 · M⁺ = 1');
  await draw.fill('0.46');
  await probability.fill('0.7');
  await expect(readout).toContainText('M⁻ = 1 · M⁺ = 1 · g_ARM = +0.00');
  await expect(figure.locator('.ed-controls-row')).toContainText('loss difference cancels');
});

test('engineering articles preserve section order and project return paths', async ({ page }) => {
  for (const post of techPosts) {
    await page.goto(`/writing/${post.slug}/?from=${post.projectSlug}`);
    const article = page.locator('.engineering-reader');
    await expect(article.locator('.engineering-masthead > a').first()).toHaveAttribute('href', `/projects/${post.projectSlug}/`);
    await expect(article.locator('.engineering-section h2')).toHaveText([...post.sections.map(s => s.heading.en), 'Related work'], {useInnerText:true});
    await page.getByRole('button', { name:'Switch to Chinese' }).click();
    await expect(article.locator('.engineering-section h2')).toHaveText([...post.sections.map(s => s.heading.zh), '相关作品'], {useInnerText:true});
    await page.getByRole('button', { name:/English/ }).click();
  }
});

test('desktop research captions share the same baseline', async ({ page }) => {
  await page.setViewportSize({width:1440, height:900});
  await page.goto('/research/');
  await page.evaluate(() => document.fonts.ready);
  const captions = page.locator('[data-paper=sasbo] .research-caption, [data-paper=sparse-meta-learning] .research-caption');
  const positions = await captions.evaluateAll(nodes => nodes.map(e => e.getBoundingClientRect().top));
  expect(positions).toHaveLength(2);
  expect(positions[1]).toBe(positions[0]);
});
