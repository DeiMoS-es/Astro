import type { APIRoute } from 'astro';
import { publicOrigin } from '../data/site-metadata';

export const GET: APIRoute = () => {
  const lines = ['User-agent: *', 'Allow: /'];
  if (publicOrigin) lines.push(`Sitemap: ${publicOrigin}/sitemap.xml`);
  return new Response(`${lines.join('\n')}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
