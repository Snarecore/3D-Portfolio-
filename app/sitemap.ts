import type { MetadataRoute } from 'next';
import { slugRoutes } from '../content';
import { absolute, isIndexable } from './seo';

export default function sitemap(): MetadataRoute.Sitemap {
    return ['', ...slugRoutes].filter(isIndexable).map((route) => ({ url: absolute(route) }));
}
