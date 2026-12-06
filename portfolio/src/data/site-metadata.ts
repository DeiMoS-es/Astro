import type { Locale } from './locales';

interface PublicRouteRecord {
  language: Locale;
  slug: string;
  visibility: 'public' | 'hidden';
  publishEligibility: 'approved' | 'draft';
}

const nonPublicDnsSuffixes = ['.localhost', '.local', '.internal', '.lan', '.home', '.invalid', '.test'];
const dnsLabel = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

const isPublicDnsHostname = (hostname: string) => {
  const normalized = hostname.toLowerCase();
  const labels = normalized.split('.');
  const topLevel = labels.at(-1) ?? '';
  return normalized.length <= 253
    && labels.length >= 2
    && labels.every((label) => dnsLabel.test(label))
    && (/^[a-z]{2,63}$/.test(topLevel) || /^xn--[a-z0-9-]{2,59}$/.test(topLevel))
    && !nonPublicDnsSuffixes.some((suffix) => normalized.endsWith(suffix));
};

export const localizedMetadata = {
  es: {
    title: 'Nagib Delgado Morales — Desarrollador Full Stack',
    description: 'Portfolio de Nagib Delgado Morales, desarrollador Full Stack especializado en PHP y Symfony, arquitectura y experiencia de usuario.',
    ogLocale: 'es_ES',
  },
  en: {
    title: 'Nagib Delgado Morales — Full Stack Developer',
    description: 'Portfolio of Nagib Delgado Morales, a Full Stack Developer specializing in PHP and Symfony, architecture, and user experience.',
    ogLocale: 'en_US',
  },
} as const;

export const resolvePublicOrigin = (candidate?: string) => {
  if (!candidate) return undefined;
  const literalOrigin = /^https:\/\/([^/?#@]+)\/?$/i.exec(candidate);
  if (!literalOrigin || literalOrigin[1].includes(':')) return undefined;
  try {
    const url = new URL(candidate);
    if (url.protocol !== 'https:'
      || url.port
      || !isPublicDnsHostname(url.hostname)
      || url.pathname !== '/'
      || url.search
      || url.hash
      || url.username
      || url.password) return undefined;
    return url.origin;
  } catch {
    return undefined;
  }
};

export const publicOrigin = resolvePublicOrigin(import.meta.env.PORTFOLIO_SITE_ORIGIN);

export const toAbsolutePublicUrl = (path: string, origin = publicOrigin) => origin
  ? new URL(path, `${origin}/`).href
  : undefined;

const experienceRoutes = [
  '/es/experiencia/wealthreader/',
  '/es/experiencia/eserpubli/',
  '/es/experiencia/hiberus/',
  '/en/experience/wealthreader/',
  '/en/experience/eserpubli/',
  '/en/experience/hiberus/',
] as const;

export const buildPublicRoutes = (projects: readonly PublicRouteRecord[]) => [
  '/es/',
  '/en/',
  ...experienceRoutes,
  ...projects
    .filter(({ visibility, publishEligibility }) => visibility === 'public' && publishEligibility === 'approved')
    .map(({ language, slug }) => language === 'es' ? `/es/proyectos/${slug}/` : `/en/projects/${slug}/`),
].sort();
