import { afterEach, expect, it } from 'vitest';
import { CATEGORY_SEO, getRouteSeo, updatePageSeo } from './seo';

const category = CATEGORY_SEO[0];
const items = [{
  slug: 'webgl-kaleido-prism-hero',
  name: 'Kaleido Prism',
  category: category.name,
  description: 'Fallback description',
}];

const originalHead = document.head.innerHTML;
afterEach(() => { document.head.innerHTML = originalHead; });

it('reuses prerendered route data and clears it when leaving a collection', () => {
  document.head.innerHTML = `
    <script type="application/ld+json">{"@type":"WebSite"}</script>
    <script id="modui-jsonld-schema" type="application/ld+json" data-seo-build>[]</script>`;
  const schema = () => document.getElementById('modui-jsonld-schema');
  const initial = schema();
  const detail = getRouteSeo('/components/' + items[0].slug, items);
  updatePageSeo(detail);
  expect(schema()).toBe(initial);
  expect(detail.description).not.toBe(items[0].description);
  expect(schema()?.textContent).toContain('SoftwareSourceCode');
  expect(document.title).toBe(detail.title);

  const path = '/categories/' + category.slug;
  updatePageSeo(getRouteSeo(path, items));
  expect(schema()?.textContent).toContain('CollectionPage');
  expect(schema()?.textContent).not.toContain('SoftwareSourceCode');
  expect(document.querySelector('meta[name="twitter:url"]')?.getAttribute('content')).toBe(
    document.querySelector('link[rel="canonical"]')?.getAttribute('href')
  );
  updatePageSeo(getRouteSeo('/docs', items));
  expect(schema()).toBeNull();
  expect(document.querySelectorAll('script[type="application/ld+json"]')).toHaveLength(1);
});

it('derives homepage counts from the registry and clears noindex on return', () => {
  updatePageSeo(getRouteSeo('/components/missing', items));
  const robots = document.querySelector('meta[name="robots"]');
  expect(robots?.getAttribute('content')).toContain('noindex');
  const home = getRouteSeo('/', items);
  updatePageSeo(home);
  expect(robots?.getAttribute('content')).not.toContain('noindex');
  expect(home.description).toContain('Explore 1 interactive');
  expect(getRouteSeo('/', [...items, ...items]).description).toContain('Explore 2 interactive');
});
