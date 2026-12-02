import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const experienceFields = {
  title: z.string(),
  subtitle: z.string().optional(),
  dateDisplay: z.string(),
  startDate: z.string().regex(/^\d{4}-\d{2}$/),
};

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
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
  schema: z.object(experienceFields),
});

const education = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/education' }),
  schema: z.object({
    ...experienceFields,
    status: z.string().optional(),
    rank: z.string().optional(),
  }),
});

const skills = defineCollection({
  loader: file('src/content/skills.yaml'),
  schema: z.object({
    name: z.string(),
    group: z.enum(['languages', 'frameworks', 'tools']),
    level: z.enum(['primary', 'familiar']),
    order: z.number().int().optional(),
  }),
});

const site = defineCollection({
  loader: file('src/content/site.yaml'),
  schema: z.object({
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
