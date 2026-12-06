import type { CollectionEntry } from 'astro:content';
import type { Locale } from './locales';

export type ProjectRecord = CollectionEntry<'projects'>['data'];

export const projectUrl = (project: Pick<ProjectRecord, 'language' | 'slug'>) =>
  project.language === 'es'
    ? `/es/proyectos/${project.slug}/`
    : `/en/projects/${project.slug}/`;

export const publicProjects = (projects: readonly ProjectRecord[], locale?: Locale) => projects
  .filter((project) => project.visibility === 'public'
    && project.publishEligibility === 'approved'
    && (!locale || project.language === locale))
  .sort((left, right) => left.order - right.order || left.slug.localeCompare(right.slug));

export const findProjectAlternate = (
  project: ProjectRecord,
  projects: readonly ProjectRecord[],
) => publicProjects(projects).find((candidate) =>
  candidate.translationId === project.translationId && candidate.language !== project.language,
);

export const getProjectRecords = async () => {
  const { getCollection } = await import('astro:content');
  return (await getCollection('projects')).map(({ data }) => data);
};

export const getPublicProjects = async (locale?: Locale) => publicProjects(await getProjectRecords(), locale);
