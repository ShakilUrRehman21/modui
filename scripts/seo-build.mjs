/**
 * Build-time SEO generator for ModUI.
 *
 * The app is a client-rendered SPA, so every URL used to serve the same
 * index.html -- same <title>, same description, and a canonical pointing at
 * the homepage. Google read that canonical as "this page is a duplicate of /"
 * and declined to index 29 of 30 URLs.
 *
 * This script runs after `vite build` and writes a real HTML file per route
 * with its own title, description, canonical, Open Graph tags, JSON-LD and a
 * crawlable content block. React boots over it as usual.
 *
 * It also regenerates sitemap.xml from the registry so the two can't drift.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { routeSeo } from '../src/lib/routeSeo.mjs';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const SEO_DATA = JSON.parse(readFileSync(join(ROOT, 'src/lib/seoData.json'), 'utf8'));
const BASE_URL = SEO_DATA.baseUrl;
const CATEGORY_META = SEO_DATA.categories;
const CATEGORY_BY_NAME = new Map(CATEGORY_META.map((c) => [c.name, c]));

/* ---------------------------------------------------------------------------
   Read the component registry.
   The item files import source code with Vite's `?raw`, so Node can't import
   them directly -- the fields are plain string literals, so we read them out.
--------------------------------------------------------------------------- */
function field(src, key) {
  const re = new RegExp(`\\b${key}:\\s*(?:\\n\\s*)?(['"\`])((?:\\\\.|(?!\\1)[\\s\\S])*)\\1`);
  const m = src.match(re);
  return m ? m[2].replace(/\\'/g, "'").replace(/\s+/g, ' ').trim() : '';
}

function arrayField(src, key) {
  const m = src.match(new RegExp(`\\b${key}:\\s*\\[([\\s\\S]*?)\\]`));
  if (!m) return [];
  return [...m[1].matchAll(/(['"])((?:\\.|(?!\1)[^\\])*)\1/g)].map((x) => x[2]);
}

function readActiveSlugs() {
  const indexSrc = readFileSync(join(ROOT, 'src/registry/items/index.ts'), 'utf8');
  const slugs = new Set();
  for (const m of indexSrc.matchAll(/from\s+['"]\.\/([^'"]+)['"]/g)) {
    slugs.add(m[1]);
  }
  return slugs;
}

function readRegistry() {
  const dir = join(ROOT, 'src/registry/items');
  const activeFiles = readActiveSlugs();
  return readdirSync(dir)
    .filter((f) => f.endsWith('.ts') && f !== 'index.ts' && activeFiles.has(f.replace(/\.ts$/, '')))
    .map((f) => {
      const src = readFileSync(join(dir, f), 'utf8');
      return {
        slug: field(src, 'slug') || f.replace(/\.ts$/, ''),
        name: field(src, 'name'),
        description: field(src, 'description'),
        category: field(src, 'category'),
        tags: arrayField(src, 'tags'),
        features: arrayField(src, 'features'),
        status: field(src, 'status'),
        updatedAt: field(src, 'updatedAt') || field(src, 'publishedAt'),
      };
    })
    .filter((c) => c.status === 'published' && c.name && c.description);
}

/* ---------------------------------------------------------------------------
   Per-route metadata
--------------------------------------------------------------------------- */
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Update pageUpdatedAt in seoData.json for significant edits outside the registry.
// ISO calendar dates sort chronologically, including in builds without Git history.
function lastModified(path, items = []) {
  const dates = [SEO_DATA.pageUpdatedAt?.[path], ...items.map(item => item.updatedAt)];
  return dates.filter(date =>
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) &&
    new Date(date).toISOString().slice(0, 10) === date
  ).sort().at(-1);
}

function buildRoutes(components) {
  const total = components.length;
  const categoryLinks = CATEGORY_META
    .filter(cat => components.some(c => c.category === cat.name))
    .map(cat => `<a href="/categories/${cat.slug}">${esc(cat.name)}</a>`)
    .join(' · ');

  const routes = [
    {
      path: '/',
      lastmod: lastModified('/', components),
      priority: '1.0',
      changefreq: 'weekly',
      body:
        `<h1>ModUI</h1><p>${total} crafted React components you copy into your own codebase. No package to install, no runtime CSS dependency.</p>` +
        `<nav><a href="/components">Browse all ${total} components</a> · <a href="/docs">Documentation</a></nav>` +
        `<nav aria-label="Categories">${categoryLinks}</nav>` +
        `<ul>${components.map((c) => `<li><a href="/components/${c.slug}">${esc(c.name)}</a></li>`).join('')}</ul>`,
    },
    {
      path: '/components',
      lastmod: lastModified('/components', components),
      priority: '0.9',
      changefreq: 'weekly',
      body:
        `<h1>Component catalog</h1><p>All ${total} ModUI components.</p>` +
        `<nav aria-label="Categories">${categoryLinks}</nav><ul>` +
        components
          .map((c) => `<li><a href="/components/${c.slug}">${esc(c.name)}</a> — ${esc(c.description)}</li>`)
          .join('') +
        '</ul>',
    },
    {
      path: '/docs',
      lastmod: lastModified('/docs'),
      priority: '0.8',
      changefreq: 'monthly',
      body: '<h1>Documentation</h1><p>Architecture, design tokens, theming and accessibility guidelines for ModUI.</p>',
    },
  ];

  for (const cat of CATEGORY_META) {
    const items = components.filter((c) => c.category === cat.name);
    if (items.length === 0) continue;
    routes.push({
      path: `/categories/${cat.slug}`,
      lastmod: lastModified(`/categories/${cat.slug}`, items),
      priority: '0.85',
      changefreq: 'weekly',
      body:
        `<nav><a href="/">Home</a> / <a href="/components">Components</a> / ${esc(cat.name)}</nav>` +
        `<h1>${esc(cat.h1)}</h1>` +
        `<p>${esc(cat.description)}</p>` +
        `<ul>${items.map((c) => `<li><a href="/components/${c.slug}">${esc(c.name)}</a> — ${esc(c.description)}</li>`).join('')}</ul>`,
    });
  }

  for (const c of components) {
    const catMeta = CATEGORY_BY_NAME.get(c.category);
    const related = components
      .filter((other) => other.category === c.category && other.slug !== c.slug)
      .slice(0, 6);
    routes.push({
      path: `/components/${c.slug}`,
      priority: '0.8',
      changefreq: 'monthly',
      lastmod: lastModified(`/components/${c.slug}`, [c]),
      body:
        `<nav><a href="/">Home</a> / <a href="/components">Components</a>` +
        (catMeta ? ` / <a href="/categories/${catMeta.slug}">${esc(c.category)}</a>` : '') +
        ` / ${esc(c.name)}</nav>` +
        `<h1>${esc(c.name)}</h1>` +
        `<p>${esc(c.description)}</p>` +
        `<p>Category: ${catMeta ? `<a href="/categories/${catMeta.slug}">${esc(c.category)}</a>` : esc(c.category)}</p>` +
        (c.features.length > 0 ? `<h2>Key Features</h2><ul>${c.features.map((ft) => `<li>${esc(ft)}</li>`).join('')}</ul>` : '') +
        (related.length > 0 ? `<h2>Related ${esc(c.category)}</h2><ul>${related.map((r) => `<li><a href="/components/${r.slug}">${esc(r.name)}</a></li>`).join('')}</ul>` : '') +
        `<ul>${c.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` +
        `<p>React + TypeScript source you copy into your project. MIT licensed.</p>`,
    });
  }

  return routes.map(route => ({ ...route, ...routeSeo(route.path, components, SEO_DATA) }));
}

/* ---------------------------------------------------------------------------
   Rewrite the built shell for one route
--------------------------------------------------------------------------- */
function renderRoute(shell, route) {
  const url = `${BASE_URL}${route.path === '/' ? '/' : route.path}`;
  let html = shell;

  const setMeta = (attr, key, value) => {
    const re = new RegExp(`<meta\\s+${attr}="${key}"[^>]*>`);
    const tag = `<meta ${attr}="${key}" content="${esc(value)}" />`;
    html = re.test(html) ? html.replace(re, tag) : html.replace('</head>', `    ${tag}\n  </head>`);
  };

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(route.title)}</title>`);
  setMeta('name', 'description', route.description);
  if (route.keywords) setMeta('name', 'keywords', route.keywords.join(', '));
  else html = html.replace(/<meta\s+name="keywords"[^>]*>/, '');

  // The canonical is the whole ballgame: it used to say "/" on every page.
  const canonical = `<link rel="canonical" href="${url}" />`;
  html = /<link rel="canonical"[^>]*>/.test(html)
    ? html.replace(/<link rel="canonical"[^>]*>/, canonical)
    : html.replace('</head>', `    ${canonical}\n  </head>`);

  setMeta('property', 'og:url', url);
  setMeta('property', 'og:title', route.title);
  setMeta('property', 'og:description', route.description);
  setMeta('property', 'og:type', route.ogType || 'website');
  setMeta('name', 'twitter:url', url);
  setMeta('name', 'twitter:title', route.title);
  setMeta('name', 'twitter:description', route.description);

  if (route.jsonLd) {
    html = html.replace(
      '</head>',
      `    <script type="application/ld+json" data-seo-build id="modui-jsonld-schema">${JSON.stringify(route.jsonLd).replace(/</g, '\\u003c')}</script>\n  </head>`,
    );
  }

  // Real content for the crawler. React clears #root and renders over it, so
  // this is only on screen until the bundle boots -- styled just enough that
  // the moment reads as the page loading rather than as broken markup.
  const shellStyle = [
    'max-width:72ch',
    'margin:0 auto',
    'padding:18vh 24px 0',
    'font-family:system-ui,-apple-system,sans-serif',
    'color:#5A6178',
    'font-size:15px',
    'line-height:1.6',
  ].join(';');
  html = html.replace(
    /<div id="root">\s*<\/div>/,
    `<div id="root"><div data-prerendered="true" style="${shellStyle}">${route.body}</div></div>`,
  );

  return html;
}

/* ---------------------------------------------------------------------------
   Sitemap
--------------------------------------------------------------------------- */
function renderSitemap(routes) {
  const urls = routes
    .map(
      (r) =>
        `  <url>\n    <loc>${BASE_URL}${r.path === '/' ? '/' : r.path}</loc>\n` +
        (r.lastmod ? `    <lastmod>${r.lastmod}</lastmod>\n` : '') +
        `    <changefreq>${r.changefreq}</changefreq>\n` +
        `    <priority>${r.priority}</priority>\n  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/* ------------------------------------------------------------------------ */
const components = readRegistry();
if (components.length === 0) {
  console.error('[seo] no published components parsed from src/registry/items — aborting');
  process.exit(1);
}

// `vite build` regenerates dist/index.html, but this script also WRITES it (the
// '/' route). Strip anything a previous run injected so re-running without a
// rebuild can't compound its own output.
const shell = readFileSync(join(DIST, 'index.html'), 'utf8')
  .replace(/<script type="application\/ld\+json" data-seo-build[^>]*>[\s\S]*?<\/script>\s*/g, '')
  .replace(/<div id="root">[\s\S]*?<\/div>\s*<\/body>/, '<div id="root"></div>\n  </body>');
const routes = buildRoutes(components);

for (const route of routes) {
  const out = route.path === '/' ? join(DIST, 'index.html') : join(DIST, `${route.path.slice(1)}.html`);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, renderRoute(shell, route), 'utf8');
}

const sitemap = renderSitemap(routes);
writeFileSync(join(DIST, 'sitemap.xml'), sitemap, 'utf8');
writeFileSync(join(ROOT, 'public/sitemap.xml'), sitemap, 'utf8');

console.log(`[seo] ${routes.length} routes written (${components.length} components), sitemap regenerated`);
