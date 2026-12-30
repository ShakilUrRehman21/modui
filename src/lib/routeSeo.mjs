// Used by both Vite's client and the post-build HTML generator.
export function routeSeo(path, items, data) {
  const base = data.baseUrl;
  const count = items.length;
  const context = 'https://schema.org';
  const list = (name, url, entries) => ({
    '@context': context, '@type': 'CollectionPage', name, url,
    mainEntity: {
      '@type': 'ItemList', numberOfItems: entries.length,
      itemListElement: entries.map((item, index) => ({
        '@type': 'ListItem', position: index + 1, name: item.name,
        url: base + '/components/' + item.slug,
      })),
    },
  });
  const crumbs = (name, url) => ({
    '@context': context, '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: base + '/' },
      { '@type': 'ListItem', position: 2, name: 'Components', item: base + '/components' },
      { '@type': 'ListItem', position: 3, name, item: url },
    ],
  });

  if (path === '/') return {
    canonicalPath: path,
    title: 'ModUI — Crafted React UI Components, Audio DSP & Micro-Interactions',
    description: `Explore ${count} interactive React components with live demos, from animated buttons to WebGL backgrounds. Copy TypeScript and CSS into your project.`,
  };
  if (path === '/docs') return {
    canonicalPath: path,
    title: 'Documentation & Architecture Guide — ModUI',
    description: 'Learn how to add ModUI components to a React project, customize design tokens, set up themes and support accessible interactions.',
  };
  if (path === '/components') return {
    canonicalPath: path,
    title: `Component Catalog — ${count} Interactive React Primitives | ModUI`,
    description: `Browse all ${count} React components by category. Preview carousels, accordions, text animations and Web Audio controls before copying the source.`,
    jsonLd: list('ModUI Component Catalog', base + path, items),
  };
  const url = base + path;
  const cat = data.categories.find(c => path === '/categories/' + c.slug);
  if (cat) return {
    canonicalPath: path, title: cat.title, description: cat.description, keywords: cat.keywords,
    jsonLd: [
      { ...list(cat.h1, url, items.filter(c => c.category === cat.name)), description: cat.description },
      crumbs(cat.name, url),
    ],
  };
  const item = items.find(c => path === '/components/' + c.slug);
  if (!item) return {
    canonicalPath: path, title: 'Page Not Found — ModUI',
    description: 'The requested page could not be found in the ModUI library.',
    noindex: true,
  };
  const entry = data.components[item.slug];
  const description = entry?.description || item.description;
  return {
    canonicalPath: path, title: entry?.title || `${item.name} — React Component | ModUI`,
    description, ogType: 'article', keywords: [...(item.tags || []), 'react component', 'typescript'],
    jsonLd: [{
      '@context': context, '@type': 'SoftwareSourceCode', name: item.name, url, description,
      programmingLanguage: ['TypeScript', 'React', 'CSS'], runtimePlatform: 'Browser',
      codeRepository: 'https://github.com/ShakilUrRehman21/modui',
      keywords: item.tags?.join(', '),
      license: 'https://opensource.org/licenses/MIT',
      author: { '@type': 'Organization', name: 'ModUI Lab', url: base },
    }, crumbs(item.name, url)],
  };
}
