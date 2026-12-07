import { defineCollection, z } from 'astro:content';

const projects = defineCollection({
  type: 'content',
  schema: z.object({
    locale: z.enum(['it', 'en']),
    routeSlug: z.string().regex(/^[a-z0-9-]+$/),
    translationSlug: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(5),
    description: z.string().min(40).max(170),
    order: z.number().int().positive().default(100),
    category: z.string().min(2),
    image: z.string().refine((value) => value.startsWith('/') || /^https?:\/\//.test(value)).optional(),
    imageAlt: z.string().min(8).optional(),
    tags: z.array(z.string()).min(1),
    featured: z.boolean().default(false)
  })
});

const notes = defineCollection({
  type: 'content',
  schema: z.object({
    locale: z.enum(['it', 'en']),
    routeSlug: z.string().regex(/^[a-z0-9-]+$/),
    translationSlug: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(5),
    description: z.string().min(40).max(170),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false)
  })
});

export const collections = { projects, notes };