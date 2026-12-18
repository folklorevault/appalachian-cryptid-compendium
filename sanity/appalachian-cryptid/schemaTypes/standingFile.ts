import {defineType, defineField, defineArrayMember, type ValidationContext} from 'sanity'

/**
 * A standing file: an evergreen hub that gathers case files around what the
 * stories are for. The Case Drawers sort by where, the Anomalies Desk by kind,
 * standing files by why. Numbered SF-### and revised in place (never dated
 * like a bulletin). Each one gets a short announcement bulletin that links to
 * it, never the reverse.
 *
 * Page: /standing-files/{slug}. In-preparation files show dimmed on the
 * homepage band and the index, and get no page until they are opened, so
 * only open files must have the essay and SEO fields filled in.
 */

const isOpen = (context: ValidationContext) => context.document?.status === 'open'

/** Required once the file is open; in-preparation files may leave it blank. */
const requiredWhenOpen = (message: string) => (value: unknown, context: ValidationContext) => {
  if (!isOpen(context)) return true
  const empty = value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)
  return empty ? message : true
}

export default defineType({
  name: 'standingFile',
  title: 'Standing File',
  type: 'document',
  groups: [
    {name: 'file', title: 'File', default: true},
    {name: 'living', title: 'Living parts'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      group: 'file',
      description: 'The umbrella question, e.g. "Does Bigfoot Live in Appalachia?"',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'subtitle',
      title: 'Subtitle',
      type: 'string',
      group: 'file',
      description: 'e.g. "The Bureau Reviews the File"',
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'file',
      description:
        'The page lives at /standing-files/{slug}. Set it once and never change it: the page keeps its search ranking only while the address stays put.',
      options: {source: 'title', maxLength: 96},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'sfNumber',
      title: 'Standing File number',
      type: 'string',
      group: 'file',
      description: 'e.g. "SF-001". Each number is used once.',
      validation: (Rule) =>
        Rule.required()
          .regex(/^SF-\d{3}$/, {name: 'SF-###'})
          .error('Use the form SF-001')
          .custom(async (value, context) => {
            if (!value) return true
            const id = (context.document?._id ?? '').replace(/^drafts\./, '')
            const client = context.getClient({apiVersion: '2024-01-01'})
            const taken = await client.fetch<number>(
              'count(*[_type == "standingFile" && sfNumber == $value && !(_id in [$id, $draft])])',
              {value, id, draft: `drafts.${id}`},
            )
            return taken > 0 ? `${value} is already used by another standing file` : true
          }),
    }),
    defineField({
      name: 'topicLabel',
      title: 'Topic wording',
      type: 'string',
      group: 'file',
      description:
        'How case files and events link back here, e.g. "Appalachian Bigfoot" (shown as "more Appalachian Bigfoot files" and "The lore behind it: Appalachian Bigfoot"). Use the topic, never a single creature name. Falls back to the title.',
      validation: (Rule) => Rule.max(40),
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      group: 'file',
      options: {
        list: [
          {title: 'Open', value: 'open'},
          {title: 'In preparation', value: 'in-preparation'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'in-preparation',
      description:
        'In-preparation files show dimmed on the homepage band and in "Other standing files" and get no page yet.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'revisedAt',
      title: 'Revised',
      type: 'date',
      group: 'file',
      description: 'Shown as "Rev." Change it whenever the files, the events or the essay change.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      group: 'file',
      description: 'Card text on the homepage band and the index. Also the meta description fallback.',
      validation: (Rule) => Rule.required().max(200),
    }),
    defineField({
      name: 'lede',
      title: 'Lede',
      type: 'array',
      group: 'file',
      of: [defineArrayMember({type: 'block', styles: [{title: 'Normal', value: 'normal'}], lists: []})],
      description: 'The opening paragraphs under the title.',
      validation: (Rule) => Rule.custom(requiredWhenOpen('An open file needs a lede')),
    }),
    defineField({
      name: 'shortAnswer',
      title: 'Short answer',
      type: 'text',
      rows: 4,
      group: 'file',
      description:
        'A plain answer to the title question, on memo paper near the top. Two to four sentences: this is what Google lifts for the featured snippet.',
    }),
    defineField({
      name: 'caseFiles',
      title: 'Case files',
      type: 'array',
      group: 'file',
      description: 'The case files this standing file gathers. Cards show in this order.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'standingFileEntry',
          fields: [
            defineField({
              name: 'file',
              title: 'Case file',
              type: 'reference',
              to: [{type: 'cryptid'}, {type: 'anomaly'}],
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'placeLabel',
              title: 'Place label',
              type: 'string',
              description: 'Where this file sits, e.g. "Wise County, VA".',
              validation: (Rule) => Rule.required().warning('Cards look bare without a place label'),
            }),
            defineField({
              name: 'blurb',
              title: 'Blurb',
              type: 'text',
              rows: 3,
              description:
                "Two or three sentences at most; depth stays in the case file. Leave empty to use the file's own description.",
              validation: (Rule) =>
                Rule.max(400).warning('Keep blurbs short so the hub does not compete with the case file'),
            }),
          ],
          preview: {
            select: {title: 'file.name', subtitle: 'placeLabel', media: 'file.gridImage'},
          },
        }),
      ],
      validation: (Rule) =>
        Rule.custom(requiredWhenOpen('An open file needs at least one case file')).custom((entries) => {
          const refs = (entries as {file?: {_ref?: string}}[] | undefined)
            ?.map((e) => e.file?._ref)
            .filter(Boolean)
          return refs && new Set(refs).size !== refs.length ? 'Each case file should appear once' : true
        }),
    }),
    defineField({
      name: 'body',
      title: 'Essay',
      type: 'array',
      group: 'file',
      description:
        'The essay, in sections with H2 headings. End with the Bureau Position or a closing section. Insert "Glossary goes here" where the word list should appear.',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [
            {title: 'Normal', value: 'normal'},
            {title: 'H2', value: 'h2'},
            {title: 'H3', value: 'h3'},
            {title: 'Quote', value: 'blockquote'},
          ],
        }),
        defineArrayMember({
          type: 'object',
          name: 'glossaryPlacement',
          title: 'Glossary goes here',
          fields: [
            defineField({
              name: 'heading',
              title: 'Heading',
              type: 'string',
              description: 'Optional heading over the word list, e.g. "What the mountains call it".',
            }),
          ],
          preview: {
            select: {heading: 'heading'},
            prepare: ({heading}) => ({title: 'Glossary goes here', subtitle: heading}),
          },
        }),
      ],
      validation: (Rule) => Rule.custom(requiredWhenOpen('An open file needs its essay')),
    }),
    defineField({
      name: 'glossary',
      title: 'Glossary',
      type: 'array',
      group: 'file',
      description:
        'Word-and-meaning list. Shows where "Glossary goes here" sits in the essay, or after the essay if it is not placed.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'glossaryEntry',
          fields: [
            defineField({name: 'term', title: 'Term', type: 'string', validation: (Rule) => Rule.required()}),
            defineField({
              name: 'definition',
              title: 'Definition',
              type: 'array',
              of: [defineArrayMember({type: 'block', styles: [{title: 'Normal', value: 'normal'}], lists: []})],
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {select: {title: 'term'}},
        }),
      ],
    }),
    defineField({
      name: 'relatedBulletins',
      title: 'Related bulletins',
      type: 'array',
      group: 'file',
      description: 'Include the announcement bulletin.',
      of: [defineArrayMember({type: 'reference', to: [{type: 'bulletin'}]})],
      validation: (Rule) => Rule.unique(),
    }),

    // ── Living parts ──────────────────────────────────────────
    defineField({
      name: 'eventsMatch',
      title: 'Events to show',
      type: 'object',
      group: 'living',
      description:
        'Upcoming events are pulled live from the Events list; never type a date here. Leave both empty for topics with no events.',
      fields: [
        defineField({
          name: 'cases',
          title: 'Case files',
          type: 'array',
          description: 'Show events whose "Case files" include any of these.',
          of: [defineArrayMember({type: 'reference', to: [{type: 'cryptid'}, {type: 'anomaly'}]})],
          validation: (Rule) => Rule.unique(),
        }),
        defineField({
          name: 'legends',
          title: 'Celebrates',
          type: 'array',
          description:
            'Show events whose "Celebrates" field matches one of these exactly, e.g. "Bigfoot". The first one names the "All … events" link.',
          of: [defineArrayMember({type: 'string'})],
          options: {layout: 'tags'},
        }),
      ],
    }),
    defineField({
      name: 'eventsFallback',
      title: 'Annual gatherings (off-season list)',
      type: 'array',
      group: 'living',
      description: 'Shown when no matching event has upcoming dates. No dates here.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'gathering',
          fields: [
            defineField({name: 'name', title: 'Name', type: 'string', validation: (Rule) => Rule.required()}),
            defineField({name: 'town', title: 'Town', type: 'string', description: 'e.g. "Marion, NC"'}),
            defineField({name: 'cadence', title: 'Cadence', type: 'string', description: 'e.g. "Held each fall"'}),
          ],
          preview: {select: {title: 'name', subtitle: 'town'}},
        }),
      ],
    }),
    defineField({
      name: 'recommendations',
      title: 'Bureau recommendations',
      type: 'array',
      group: 'living',
      description: 'Typed as a memo in the sidebar. One line each.',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'reportPrompt',
      title: 'File a Report heading',
      type: 'string',
      group: 'living',
      description: 'e.g. "Heard something big on the ridge?" Falls back to a general prompt.',
    }),
    defineField({
      name: 'statusLine',
      title: 'Status line',
      type: 'string',
      group: 'living',
      description: 'Leave empty for "File status: Open. Monitoring: Active."',
    }),

    // ── SEO ──────────────────────────────────────────────────
    defineField({
      name: 'metaTitle',
      title: 'Meta Title (SEO)',
      type: 'string',
      group: 'seo',
      description:
        'Lead with the topic, never a creature name, e.g. "Does Bigfoot Live in Appalachia? | Bureau File Review". Aim for 50-60 characters. Avoid em dashes.',
      validation: (Rule) =>
        Rule.custom(requiredWhenOpen('An open file needs a meta title')).max(65).warning(
          'Google truncates titles past ~60 characters.',
        ),
    }),
    defineField({
      name: 'metaDescription',
      title: 'Meta Description (SEO)',
      type: 'text',
      rows: 2,
      group: 'seo',
      description: 'Aim for 150-155 characters. Avoid em dashes.',
      validation: (Rule) =>
        Rule.custom(requiredWhenOpen('An open file needs a meta description')).max(160).warning(
          'Google truncates descriptions past ~155 characters.',
        ),
    }),
    defineField({
      name: 'ogImage',
      title: 'Share image',
      type: 'image',
      group: 'seo',
      description: 'Link-preview image (1200 × 630). Falls back to the site card.',
      fields: [defineField({name: 'alt', title: 'Alt Text', type: 'string'})],
    }),
  ],
  orderings: [
    {title: 'SF number', name: 'sfNumberAsc', by: [{field: 'sfNumber', direction: 'asc'}]},
    {title: 'Revised (newest)', name: 'revisedDesc', by: [{field: 'revisedAt', direction: 'desc'}]},
  ],
  preview: {
    select: {title: 'title', number: 'sfNumber', status: 'status'},
    prepare: ({title, number, status}) => ({
      title,
      subtitle: [number, status === 'in-preparation' ? 'In preparation' : 'Open'].filter(Boolean).join(' · '),
    }),
  },
})
