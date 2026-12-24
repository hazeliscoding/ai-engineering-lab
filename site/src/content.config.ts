import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        // Journal entries and notes are dated; the journal index sorts by this.
        date: z.coerce.date().optional(),
        // Which library shelf a page belongs to.
        kind: z.enum(['foundation', 'concept', 'pattern', 'glossary', 'journal', 'failure', 'method', 'notes']).optional(),
        // Curriculum module id from curriculum/prerequisites.json, for foundation pages.
        module: z.string().optional(),
      }),
    }),
  }),
};
