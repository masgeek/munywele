import { getPayload, type Payload } from 'payload'
import config from '@/payload.config'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// These tests create and delete real rows, so refuse to run against anything that
// is not obviously a throwaway database (the CI database, or *_test / *_mig / *_scratch).
const dbName = new URL(process.env.DATABASE_URL ?? 'postgres://x/none').pathname.slice(1)
if (!/(test|ci|mig|scratch)/.test(dbName)) {
  throw new Error(`Refusing to run integration tests against database "${dbName}"`)
}

let payload: Payload
const created: { collection: 'projects' | 'subscribers'; id: number }[] = []
const tag = `acl-${Date.now()}`

describe('access control', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  afterAll(async () => {
    for (const { collection, id } of created) {
      await payload.delete({
        collection,
        id,
        overrideAccess: true,
        context: { disableRevalidate: true },
      })
    }
  })

  it('hides the client of a confidential project from anonymous readers only', async () => {
    const project = await payload.create({
      collection: 'projects',
      data: {
        title: `${tag} confidential`,
        slug: `${tag}-confidential`,
        summary: 'Test project',
        client: 'Secret Client Ltd',
        clientConfidential: true,
        _status: 'published',
      },
      context: { disableRevalidate: true },
    })
    created.push({ collection: 'projects', id: project.id })

    const anonymous = await payload.findByID({
      collection: 'projects',
      id: project.id,
      overrideAccess: false,
    })
    expect(anonymous.title).toBe(`${tag} confidential`)
    expect(anonymous.client).toBeFalsy()

    const users = await payload.find({ collection: 'users', limit: 1 })
    const user = users.docs[0]
    if (user) {
      const asAdmin = await payload.findByID({
        collection: 'projects',
        id: project.id,
        user,
        overrideAccess: false,
      })
      expect(asAdmin.client).toBe('Secret Client Ltd')
    }
  })

  it('shows the client when the project is not marked confidential', async () => {
    const project = await payload.create({
      collection: 'projects',
      data: {
        title: `${tag} open`,
        slug: `${tag}-open`,
        summary: 'Test project',
        client: 'Public Client Ltd',
        clientConfidential: false,
        _status: 'published',
      },
      context: { disableRevalidate: true },
    })
    created.push({ collection: 'projects', id: project.id })

    const anonymous = await payload.findByID({
      collection: 'projects',
      id: project.id,
      overrideAccess: false,
    })
    expect(anonymous.client).toBe('Public Client Ltd')
  })

  it('does not expose draft projects to anonymous readers', async () => {
    const project = await payload.create({
      collection: 'projects',
      data: {
        title: `${tag} draft`,
        slug: `${tag}-draft`,
        summary: 'Test project',
        _status: 'draft',
      },
      context: { disableRevalidate: true },
    })
    created.push({ collection: 'projects', id: project.id })

    const result = await payload.find({
      collection: 'projects',
      where: { slug: { equals: `${tag}-draft` } },
      overrideAccess: false,
    })
    expect(result.docs).toHaveLength(0)
  })

  it('never lets anonymous readers list or create subscribers', async () => {
    const row = await payload.create({
      collection: 'subscribers',
      data: { email: `${tag}@example.test`, token: 'x'.repeat(48), status: 'pending' },
    })
    created.push({ collection: 'subscribers', id: row.id })

    await expect(
      payload.find({ collection: 'subscribers', overrideAccess: false }),
    ).rejects.toThrow()
    await expect(
      payload.create({
        collection: 'subscribers',
        data: { email: `${tag}-2@example.test`, status: 'pending' },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })
})
