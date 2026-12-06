import type { APIRoute } from 'astro';
import { getPublicProjects } from '../data/projects';
import { buildPublicRoutes, publicOrigin } from '../data/site-metadata';

export const GET: APIRoute = async () => {
  if (!publicOrigin) {
    return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><!-- URLs omitted until PORTFOLIO_SITE_ORIGIN is configured. --></urlset>\n', {
      status: 404,
      headers: { 'Content-Type': 'application/xml; charset=utf-8' },
    });
  }

  const projects = await getPublicProjects();
  const urls = buildPublicRoutes(projects)
    .map((path) => `  <url><loc>${new URL(path, `${publicOrigin}/`).href}</loc></url>`)
    .join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
