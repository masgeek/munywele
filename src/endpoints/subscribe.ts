import { randomBytes } from 'node:crypto'

import type { Endpoint, PayloadRequest } from 'payload'

import { isLocale, localizePath, type Locale } from '@/i18n/config'
import { getServerSideURL } from '@/utilities/getURL'
import { siteName } from '@/utilities/siteConfig'
import { verifyTurnstile } from '@/utilities/turnstile'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const copy: Record<Locale, { subject: string; body: (url: string) => string }> = {
  en: {
    subject: `Confirm your subscription to ${siteName}`,
    body: (url) =>
      `<p>Please confirm your subscription by opening this link:</p><p><a href="${url}">${url}</a></p><p>If you did not ask for this, ignore this email and nothing will happen.</p>`,
  },
  sw: {
    subject: `Thibitisha usajili wako wa ${siteName}`,
    body: (url) =>
      `<p>Tafadhali thibitisha usajili wako kwa kufungua kiungo hiki:</p><p><a href="${url}">${url}</a></p><p>Kama hukuomba hili, puuza barua pepe hii na hakuna kitakachotokea.</p>`,
  },
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

/** POST /api/subscribe: start a double opt-in subscription. */
const subscribe: Endpoint = {
  path: '/subscribe',
  method: 'post',
  handler: async (req: PayloadRequest) => {
    let body: { email?: unknown; locale?: unknown } = {}
    try {
      body = (await req.json?.()) ?? {}
    } catch {
      return json({ ok: false }, 400)
    }

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const locale: Locale = isLocale(String(body.locale)) ? (body.locale as Locale) : 'en'
    if (!EMAIL.test(email) || email.length > 254) return json({ ok: false }, 400)

    const human = await verifyTurnstile(
      req.headers.get('x-turnstile-token'),
      req.headers.get('cf-connecting-ip'),
    )
    if (!human) return json({ ok: false, reason: 'spam' }, 400)

    const { payload } = req
    const existing = await payload.find({
      collection: 'subscribers',
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const current = existing.docs[0]

    // Confirmed subscribers get the same response, so the endpoint never reveals who is on the list.
    if (current?.status === 'confirmed') return json({ ok: true })

    const token = randomBytes(24).toString('hex')
    if (current) {
      await payload.update({
        collection: 'subscribers',
        id: current.id,
        data: { token, locale, status: 'pending' },
        overrideAccess: true,
      })
    } else {
      await payload.create({
        collection: 'subscribers',
        data: { email, locale, token, status: 'pending' },
        overrideAccess: true,
      })
    }

    const url = `${getServerSideURL()}/api/subscribe/confirm?token=${token}&locale=${locale}`
    try {
      await payload.sendEmail({
        to: email,
        subject: copy[locale].subject,
        html: copy[locale].body(url),
      })
    } catch (err) {
      payload.logger.error({ err }, 'Could not send newsletter confirmation email')
      return json({ ok: false, reason: 'email' }, 502)
    }

    return json({ ok: true })
  },
}

const redirectTo = (locale: Locale, flag: string) =>
  Response.redirect(`${getServerSideURL()}${localizePath(locale, '/')}?newsletter=${flag}`, 303)

const findByToken = async (req: PayloadRequest) => {
  const token = new URL(req.url ?? '', getServerSideURL()).searchParams.get('token') ?? ''
  const rawLocale = new URL(req.url ?? '', getServerSideURL()).searchParams.get('locale') ?? ''
  const locale: Locale = isLocale(rawLocale) ? rawLocale : 'en'
  if (token.length < 32) return { locale, doc: null }
  const found = await req.payload.find({
    collection: 'subscribers',
    where: { token: { equals: token } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return { locale, doc: found.docs[0] ?? null }
}

const confirm: Endpoint = {
  path: '/subscribe/confirm',
  method: 'get',
  handler: async (req: PayloadRequest) => {
    const { locale, doc } = await findByToken(req)
    if (!doc) return redirectTo(locale, 'invalid')
    await req.payload.update({
      collection: 'subscribers',
      id: doc.id,
      data: { status: 'confirmed', confirmedAt: new Date().toISOString() },
      overrideAccess: true,
    })
    return redirectTo(locale, 'confirmed')
  },
}

const unsubscribe: Endpoint = {
  path: '/subscribe/unsubscribe',
  method: 'get',
  handler: async (req: PayloadRequest) => {
    const { locale, doc } = await findByToken(req)
    if (!doc) return redirectTo(locale, 'invalid')
    await req.payload.update({
      collection: 'subscribers',
      id: doc.id,
      data: { status: 'unsubscribed' },
      overrideAccess: true,
    })
    return redirectTo(locale, 'unsubscribed')
  },
}

export const subscribeEndpoints: Endpoint[] = [subscribe, confirm, unsubscribe]
