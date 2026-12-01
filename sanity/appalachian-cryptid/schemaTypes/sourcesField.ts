import {defineArrayMember, defineField} from 'sanity'

/**
 * Shared "Source Documents" field for case files (cryptid + anomaly).
 * Rendered as a quiet citations list at the bottom of the detail page and
 * emitted as schema.org `citation` on the page's Article JSON-LD.
 */
export const sourcesField = defineField({
  name: 'sources',
  title: 'Source Documents',
  type: 'array',
  description:
    'Published and archival sources for this file. Shown at the bottom of the case file.',
  of: [
    defineArrayMember({
      type: 'object',
      name: 'source',
      fields: [
        defineField({name: 'title', title: 'Title', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'author', title: 'Author or Outlet', type: 'string'}),
        defineField({
          name: 'date',
          title: 'Date',
          type: 'string',
          description: 'As precise as known, e.g. "November 16, 1966" or "1975"',
        }),
        defineField({name: 'url', title: 'Link', type: 'url'}),
        defineField({
          name: 'note',
          title: 'Note',
          type: 'string',
          description:
            'What this source covers, e.g. "First press report of the Scarberry-Mallette sighting"',
        }),
      ],
      preview: {select: {title: 'title', subtitle: 'author'}},
    }),
  ],
})
