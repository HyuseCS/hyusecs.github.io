import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

function requiredFile(path: string, ...ids: string[]) {
  const inner = file(path);
  return {
    name: 'required-file',
    load: async (ctx: Parameters<typeof inner.load>[0]) => {
      ctx.store.clear();
      await inner.load(ctx);
      if (ctx.store.keys().length === 0) throw new Error(`${path}: missing, unreadable or empty`);
      for (const id of ids) if (!ctx.store.has(id)) throw new Error(`${path}: top-level key "${id}" is missing`);
    },
  };
}

const experienceFields = {
  title: z.string(),
  subtitle: z.string().optional(),
  dateDisplay: z.string(),
  startDate: z.string().regex(/^\d{4}-\d{2}$/),
};

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.strictObject({
    title: z.string(),
    date: z.string(),
    tags: z.array(z.string()),
    order: z.number().int().optional(),
    repoUrl: z.url().optional(),
    liveUrl: z.url().optional(),
  }),
});

const experience = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/experience' }),
  schema: z.strictObject(experienceFields),
});

const education = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/education' }),
  schema: z.strictObject({
    ...experienceFields,
    status: z.string().optional(),
    rank: z.string().optional(),
  }),
});

const skills = defineCollection({
  loader: requiredFile('src/content/skills.yaml'),
  schema: z.strictObject({
    name: z.string(),
    group: z.enum(['languages', 'frameworks', 'tools']),
    level: z.enum(['primary', 'familiar']),
    order: z.number().int().optional(),
  }),
});

const site = defineCollection({
  loader: requiredFile('src/content/site.yaml', 'site'),
  schema: z.strictObject({
    email: z.email(),
    phone: z.string(),
    location: z.string(),
    resumeUrl: z.string(),
    statusMessage: z.string(),
    statusState: z.string(),
    statusColor: z.enum(['green', 'yellow', 'red']),
    ongoingProjectTitle: z.string(),
    ongoingProjectStatus: z.string(),
    ongoingProjectDesc: z.string(),
  }),
});

export const collections = { projects, experience, education, skills, site };
