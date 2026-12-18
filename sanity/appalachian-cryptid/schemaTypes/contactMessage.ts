import {defineType, defineField} from 'sanity'

/**
 * A message sent through the /contact form. Created by /api/contact as a
 * DRAFT (drafts.contact-message-…) on purpose: the dataset is public, only
 * documents with a dot in their _id are hidden from unauthenticated reads, and
 * these hold the sender's name and email. Publish is removed for this type in
 * sanity.config.ts.
 *
 * This is a backup copy. The message itself is emailed to the Bureau inbox
 * through Sequenzy; reply from there. "Email delivered: no" means the send
 * failed and this copy is the only record, so answer it from here.
 */
export default defineType({
  name: 'contactMessage',
  title: 'Contact Message',
  type: 'document',
  fields: [
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {
        list: [
          {title: 'New', value: 'new'},
          {title: 'Replied', value: 'replied'},
          {title: 'Archived', value: 'archived'},
        ],
        layout: 'radio',
      },
      initialValue: 'new',
    }),
    defineField({
      name: 'emailDelivered',
      title: 'Email delivered',
      type: 'boolean',
      readOnly: true,
      description:
        'Whether Sequenzy accepted the email to the inbox. If this is off, the message never arrived by email.',
    }),
    defineField({name: 'topic', title: 'Topic', type: 'string', readOnly: true}),
    defineField({name: 'name', title: 'Name', type: 'string', readOnly: true}),
    defineField({name: 'email', title: 'Email', type: 'string', readOnly: true}),
    defineField({name: 'message', title: 'Message', type: 'text', rows: 10, readOnly: true}),
    defineField({name: 'submittedAt', title: 'Submitted', type: 'datetime', readOnly: true}),
    defineField({
      name: 'notes',
      title: 'Notes',
      type: 'text',
      rows: 3,
      description: 'Internal only.',
    }),
  ],
  orderings: [
    {title: 'Newest first', name: 'newest', by: [{field: 'submittedAt', direction: 'desc'}]},
  ],
  preview: {
    select: {name: 'name', topic: 'topic', status: 'status', delivered: 'emailDelivered', at: 'submittedAt'},
    prepare: ({name, topic, status, delivered, at}) => ({
      title: `${delivered === false ? '⚠ NOT EMAILED · ' : ''}${name || 'Unnamed'}`,
      subtitle: [topic, status, at && String(at).slice(0, 10)].filter(Boolean).join(' · '),
    }),
  },
})
