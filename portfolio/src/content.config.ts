import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

declare const process: { env: Record<string, string | undefined> };

const fixtureMode = process.env.PORTFOLIO_PROJECTS_FIXTURE === '1';
const fixtureDirectory = fixtureMode ? process.env.PORTFOLIO_PROJECTS_DIR : undefined;
if (fixtureMode && !fixtureDirectory) {
  throw new Error('PORTFOLIO_PROJECTS_FIXTURE=1 requires PORTFOLIO_PROJECTS_DIR.');
}
const projectsBase = fixtureDirectory
  ? new URL(`file:///${fixtureDirectory.replaceAll('\\', '/')}`)
  : './src/content/projects';

const publishedLink = z.object({
  availability: z.enum(['available', 'unavailable', 'private']),
  url: z.url().optional(),
}).superRefine((link, context) => {
  if (link.availability === 'available' && !link.url) {
    context.addIssue({ code: 'custom', message: 'An available link requires a URL.', path: ['url'] });
  }
  if (link.availability !== 'available' && link.url) {
    context.addIssue({ code: 'custom', message: 'Only available links may expose a URL.', path: ['url'] });
  }
});

const projects = defineCollection({
  loader: glob({
    base: projectsBase,
    pattern: '**/*.{json,yaml,yml,md,mdx}',
  }),
  schema: z.object({
    id: z.string().min(1),
    translationId: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    language: z.enum(['es', 'en']),
    visibility: z.enum(['public', 'hidden']),
    publishEligibility: z.enum(['approved', 'draft']),
    order: z.number().int().nonnegative(),
    developmentState: z.enum(['concept', 'active', 'maintenance', 'completed', 'archived']),
    category: z.string().min(1),
    technologies: z.array(z.string().min(1)),
    title: z.string().min(1),
    intro: z.string().min(1),
    context: z.string().min(1),
    challenge: z.string().min(1),
    solution: z.string().min(1).optional(),
    architecture: z.array(z.string().min(1)).default([]),
    responsibilities: z.array(z.string().min(1)).default([]),
    gallery: z.array(z.object({
      src: z.string().min(1),
      alt: z.string().min(1),
    })).default([]),
    video: z.object({
      src: z.url(),
      title: z.string().min(1),
    }).optional(),
    results: z.array(z.object({
      value: z.string().min(1),
      description: z.string().min(1),
      verified: z.literal(true),
    })).optional(),
    app: publishedLink,
    repository: publishedLink,
  }),
});

export const collections = { projects };
