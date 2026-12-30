import type { CategorySeoMeta, SeoConfig } from './seo';

export function routeSeo(
  path: string,
  items: readonly { slug: string; name: string; category: string; description: string; tags?: readonly string[] }[],
  data: {
    baseUrl: string;
    categories: CategorySeoMeta[];
    components: Record<string, { title: string; description?: string }>;
  }
): SeoConfig;
