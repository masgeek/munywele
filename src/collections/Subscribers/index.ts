import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'

/**
 * Newsletter subscribers, stored in Postgres. Public sign-up goes through the
 * /api/subscribe endpoint (double opt-in); nothing here is publicly readable,
 * and the subscription token never leaves the server.
 */
export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  access: {
    create: authenticated,
    read: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  admin: {
    defaultColumns: ['email', 'status', 'locale', 'confirmedAt', 'createdAt'],
    useAsTitle: 'email',
    description: 'People who subscribed through the website. Personal data: handle under the Kenya Data Protection Act.',
  },
  timestamps: true,
  fields: [
    { name: 'email', type: 'email', required: true, unique: true, index: true },
    {
      name: 'locale',
      type: 'select',
      defaultValue: 'en',
      options: [
        { label: 'English', value: 'en' },
        { label: 'Kiswahili', value: 'sw' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      required: true,
      index: true,
      options: [
        { label: 'Pending confirmation', value: 'pending' },
        { label: 'Confirmed', value: 'confirmed' },
        { label: 'Unsubscribed', value: 'unsubscribed' },
      ],
    },
    { name: 'confirmedAt', type: 'date', admin: { readOnly: true } },
    {
      name: 'token',
      type: 'text',
      index: true,
      access: { read: () => false },
      admin: { hidden: true },
    },
  ],
}
