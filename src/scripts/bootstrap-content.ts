/**
 * Creates the core pages (Home, About, Contact, Privacy), the contact form and the
 * header/footer navigation, in English and Kiswahili.
 *
 *   pnpm bootstrap:content                 create everything as DRAFTS
 *   BOOTSTRAP_PUBLISH=true pnpm bootstrap:content   publish immediately
 *   CONTACT_EMAIL_TO=you@example.com ...   address that receives contact form messages
 *
 * Copy comes from the company profile (see company-content.ts): review it in the
 * admin before publishing. The script is idempotent: existing pages and services
 * (matched by slug) and the "Contact" form are updated, never duplicated. Updating
 * overwrites edits made to them in the admin.
 */
import 'dotenv/config' // first: the Payload config reads the environment when imported
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

import { about, clients, contact, partners, projects, services } from './company-content'

type Locale = 'en' | 'sw'
const publish = process.env.BOOTSTRAP_PUBLISH === 'true'
const status = publish ? 'published' : 'draft'

const text = (t: string) => ({
  type: 'text' as const,
  detail: 0,
  format: 0,
  mode: 'normal' as const,
  style: '',
  text: t,
  version: 1,
})
const block = (type: 'paragraph' | 'heading', t: string, tag?: string) => ({
  type,
  children: [text(t)],
  direction: null,
  format: '' as const,
  indent: 0,
  version: 1,
  ...(type === 'heading' ? { tag } : { textFormat: 0 }),
})
const rich = (...children: ReturnType<typeof block>[]) =>
  ({
    root: { type: 'root', children, direction: null, format: '', indent: 0, version: 1 },
  }) as never

const copy = {
  en: {
    homeTitle: 'Home',
    heroH: 'Great software solves great problems',
    heroP:
      'Munywele Consulting builds web, mobile and integrated systems, and helps keep them secure and running.',
    exploreP: 'See what we can build for you, or tell us what you need.',
    whatWeDo: 'What we do',
    selectedWork: 'Selected work',
    ctaH: 'Have something in mind?',
    ctaP: 'Tell us about it.',
    ctaLabel: 'Get in touch',
    aboutTitle: 'About',
    aboutH: 'About Munywele Consulting',
    contactTitle: 'Contact',
    contactH: 'Contact us',
    contactP: 'Send us a message, email or call.',
    addressLabel: 'Visit',
    emailLabel: 'Email',
    phoneLabel: 'Phone',
    privacyTitle: 'Privacy',
    privacyH: 'Privacy notice',
    privacyP1:
      'This notice explains what personal data this website collects and why. It is a starting point: have it reviewed before publishing.',
    privacyH2: 'What we collect',
    privacyP2:
      'Contact form: your name, email address, phone number and message, used only to reply to you. Newsletter: your email address and language, used only to send the newsletter you asked for. You can unsubscribe from any email.',
    privacyH3: 'Your rights',
    privacyP3:
      'Under the Kenya Data Protection Act, 2019 you may ask to see, correct or delete the data we hold about you. Write to us using the contact form.',
    nav: { services: 'Services', projects: 'Projects', posts: 'Posts', about: 'About', contact: 'Contact', privacy: 'Privacy' },
    form: {
      title: 'Contact form',
      name: 'Full name',
      email: 'Email',
      phone: 'Phone (optional)',
      message: 'How can we help?',
      submit: 'Send message',
      thanks: 'Thank you. We have your message and will reply by email.',
      subject: 'New message from the website',
    },
  },
  sw: {
    homeTitle: 'Mwanzo',
    heroH: 'Programu bora hutatua matatizo makubwa',
    heroP:
      'Munywele Consulting huunda mifumo ya wavuti, simu na iliyounganishwa, na husaidia kuiweka salama na kufanya kazi.',
    exploreP: 'Angalia tunachoweza kukujengea, au tuambie unachohitaji.',
    whatWeDo: 'Tunachofanya',
    selectedWork: 'Kazi teule',
    ctaH: 'Una jambo akilini?',
    ctaP: 'Tuambie.',
    ctaLabel: 'Wasiliana nasi',
    aboutTitle: 'Kuhusu',
    aboutH: 'Kuhusu Munywele Consulting',
    contactTitle: 'Mawasiliano',
    contactH: 'Wasiliana nasi',
    contactP: 'Tutumie ujumbe, barua pepe au tupigie simu.',
    addressLabel: 'Tutembelee',
    emailLabel: 'Barua pepe',
    phoneLabel: 'Simu',
    privacyTitle: 'Faragha',
    privacyH: 'Taarifa ya faragha',
    privacyP1:
      'Taarifa hii inaeleza data binafsi ambayo tovuti hii hukusanya na sababu zake. Ni mwanzo tu: ipitiwe kabla ya kuchapishwa.',
    privacyH2: 'Tunachokusanya',
    privacyP2:
      'Fomu ya mawasiliano: jina lako, barua pepe, simu na ujumbe, vinavyotumika kukujibu tu. Jarida: barua pepe na lugha yako, vinavyotumika kukutumia jarida ulilolitaka tu. Unaweza kujiondoa kupitia barua pepe yoyote.',
    privacyH3: 'Haki zako',
    privacyP3:
      'Chini ya Sheria ya Ulinzi wa Data ya Kenya, 2019 unaweza kuomba kuona, kusahihisha au kufuta data tuliyo nayo kukuhusu. Tuandikie kupitia fomu ya mawasiliano.',
    nav: { services: 'Huduma', projects: 'Miradi', posts: 'Makala', about: 'Kuhusu', contact: 'Mawasiliano', privacy: 'Faragha' },
    form: {
      title: 'Fomu ya mawasiliano',
      name: 'Jina kamili',
      email: 'Barua pepe',
      phone: 'Simu (hiari)',
      message: 'Tukusaidieje?',
      submit: 'Tuma ujumbe',
      thanks: 'Asante. Tumepokea ujumbe wako na tutajibu kwa barua pepe.',
      subject: 'Ujumbe mpya kutoka kwenye tovuti',
    },
  },
} as const

const link = (label: string, url: string) => ({
  link: { type: 'custom' as const, label, url, newTab: false },
})

async function upsertPage(
  payload: Payload,
  slug: string,
  build: (l: Locale) => Record<string, unknown>,
) {
  const found = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    draft: true,
    locale: 'en',
  })
  const ctx = { disableRevalidate: true }
  let id = found.docs[0]?.id
  if (id) {
    await payload.update({ collection: 'pages', id, locale: 'en', data: build('en') as never, context: ctx, _status: status } as never)
  } else {
    const created = await payload.create({
      collection: 'pages',
      locale: 'en',
      data: { slug, ...build('en'), _status: status } as never,
      context: ctx,
    })
    id = created.id
  }
  await payload.update({
    collection: 'pages',
    id,
    locale: 'sw',
    data: { ...build('sw'), _status: status } as never,
    context: ctx,
  })
  payload.logger.info(`page "${slug}" ready (${status})`)
  return id
}

async function main() {
  const payload = await getPayload({ config })

  // Contact form ------------------------------------------------------------
  const existingForm = await payload.find({
    collection: 'forms',
    where: { title: { equals: copy.en.form.title } },
    limit: 1,
    depth: 0,
    locale: 'en',
  })
  const formFields = (l: Locale) => {
    const f = copy[l].form
    return [
      { name: 'full-name', blockType: 'text' as const, label: f.name, required: true, width: 100 },
      { name: 'email', blockType: 'email' as const, label: f.email, required: true, width: 100 },
      { name: 'phone', blockType: 'text' as const, label: f.phone, required: false, width: 100 },
      { name: 'message', blockType: 'textarea' as const, label: f.message, required: true, width: 100 },
    ]
  }
  const notifyTo = process.env.CONTACT_EMAIL_TO
  if (!notifyTo) payload.logger.warn('CONTACT_EMAIL_TO not set: contact messages will be stored but not emailed.')
  const formData = (l: Locale) => ({
    title: copy[l].form.title,
    fields: formFields(l),
    submitButtonLabel: copy[l].form.submit,
    confirmationType: 'message' as const,
    confirmationMessage: rich(block('paragraph', copy[l].form.thanks)),
    ...(l === 'en'
      ? {
          emails: notifyTo
            ? [
                {
                  emailTo: notifyTo,
                  replyTo: '{{email}}',
                  subject: copy.en.form.subject,
                  message: rich(
                    block('paragraph', 'Name: {{full-name}}'),
                    block('paragraph', 'Email: {{email}}'),
                    block('paragraph', 'Phone: {{phone}}'),
                    block('paragraph', 'Message: {{message}}'),
                  ),
                },
              ]
            : [],
        }
      : {}),
  })
  let formId = existingForm.docs[0]?.id
  if (formId) {
    await payload.update({ collection: 'forms', id: formId, locale: 'en', data: formData('en') as never })
  } else {
    formId = (await payload.create({ collection: 'forms', locale: 'en', data: formData('en') as never })).id
  }
  await payload.update({ collection: 'forms', id: formId, locale: 'sw', data: formData('sw') as never })

  // Services ----------------------------------------------------------------
  const ctx = { disableRevalidate: true }
  const serviceIds = new Map<string, number>()
  for (const [order, service] of services.entries()) {
    const data = (l: Locale) => ({
      title: service.title[l],
      summary: service.summary[l],
      order,
      featured: true,
      _status: status,
    })
    const found = await payload.find({
      collection: 'services',
      where: { slug: { equals: service.slug } },
      limit: 1,
      depth: 0,
      draft: true,
    })
    const offerings = service.offerings.map((o) => ({ title: o.en }))
    const saved = found.docs[0]
      ? await payload.update({
          collection: 'services',
          id: found.docs[0].id,
          locale: 'en',
          data: { ...data('en'), offerings } as never,
          context: ctx,
        })
      : await payload.create({
          collection: 'services',
          locale: 'en',
          data: { slug: service.slug, ...data('en'), offerings } as never,
          context: ctx,
        })
    // Reuse the array row ids, otherwise the Kiswahili update replaces the rows and drops English.
    const rows = (saved.offerings ?? []).map((row, i) => ({
      id: row.id,
      title: service.offerings[i].sw,
    }))
    await payload.update({
      collection: 'services',
      id: saved.id,
      locale: 'sw',
      data: { ...data('sw'), offerings: rows } as never,
      context: ctx,
    })
    serviceIds.set(service.slug, saved.id)
    payload.logger.info(`service "${service.slug}" ready (${status})`)
  }

  // Projects ----------------------------------------------------------------
  // Newest is listed first, so create in reverse to keep the array order on screen.
  for (const project of [...projects].reverse()) {
    const data = (l: Locale) => ({
      title: project.title[l],
      summary: project.summary[l],
      approach: rich(block('paragraph', project.approach[l])),
      featured: true,
      _status: status,
    })
    const shared = {
      services: project.services.map((s) => serviceIds.get(s)!),
      projectUrl: project.url || null,
    }
    const found = await payload.find({
      collection: 'projects',
      where: { slug: { equals: project.slug } },
      limit: 1,
      depth: 0,
      draft: true,
    })
    const id = found.docs[0]
      ? found.docs[0].id
      : (
          await payload.create({
            collection: 'projects',
            locale: 'en',
            data: { slug: project.slug, ...data('en'), ...shared } as never,
            context: ctx,
          })
        ).id
    for (const l of ['en', 'sw'] as const) {
      await payload.update({
        collection: 'projects',
        id,
        locale: l,
        data: { ...data(l), ...shared } as never,
        context: ctx,
      })
    }
    payload.logger.info(`project "${project.slug}" ready (${status})`)
  }

  // Pages -------------------------------------------------------------------
  const archive = (relationTo: 'projects' | 'services', heading: string, limit: number) => ({
    blockType: 'archive' as const,
    introContent: rich(block('heading', heading, 'h2')),
    populateBy: 'collection' as const,
    relationTo,
    limit,
  })

  await upsertPage(payload, 'home', (l) => ({
    title: copy[l].homeTitle,
    hero: {
      // A high or medium impact hero requires a media upload; use one once you have a photo.
      type: 'lowImpact',
      richText: rich(block('heading', copy[l].heroH, 'h1'), block('paragraph', copy[l].heroP)),
    },
    layout: [
      {
        blockType: 'cta',
        richText: rich(block('paragraph', copy[l].exploreP)),
        links: [
          { link: { type: 'custom', label: copy[l].whatWeDo, url: '/services', appearance: 'default', newTab: false } },
          { link: { type: 'custom', label: copy[l].ctaLabel, url: '/contact', appearance: 'outline', newTab: false } },
        ],
      },
      archive('services', copy[l].whatWeDo, services.length),
      archive('projects', copy[l].selectedWork, projects.length),
      {
        blockType: 'cta',
        richText: rich(block('heading', copy[l].ctaH, 'h2'), block('paragraph', copy[l].ctaP)),
        links: [{ link: { type: 'custom', label: copy[l].ctaLabel, url: '/contact', appearance: 'default', newTab: false } }],
      },
    ],
  }))

  const contentBlock = (...children: ReturnType<typeof block>[]) => ({
    blockType: 'content' as const,
    columns: [{ size: 'twoThirds' as const, richText: rich(...children), enableLink: false }],
  })

  const columns = (size: 'half' | 'oneThird', cols: ReturnType<typeof block>[][]) => ({
    blockType: 'content' as const,
    columns: cols.map((c) => ({ size, richText: rich(...c), enableLink: false })),
  })

  await upsertPage(payload, 'about', (l) => ({
    title: copy[l].aboutTitle,
    hero: { type: 'lowImpact', richText: rich(block('heading', copy[l].aboutH, 'h1')) },
    layout: [
      contentBlock(block('paragraph', about.background[l])),
      columns('half', [
        [block('heading', about.visionH[l], 'h2'), block('paragraph', about.vision[l])],
        [block('heading', about.missionH[l], 'h2'), block('paragraph', about.mission[l])],
      ]),
      contentBlock(
        block('heading', about.valuesH[l], 'h2'),
        block('paragraph', about.values[l]),
        block('heading', about.methodH[l], 'h2'),
        block('paragraph', about.method[l]),
        block('paragraph', about.steps[l]),
        block('heading', about.securityH[l], 'h2'),
        block('paragraph', about.security[l]),
      ),
      columns('half', [
        [block('heading', about.clientsH[l], 'h2'), ...clients.map((c) => block('paragraph', c))],
        [block('heading', about.partnersH[l], 'h2'), ...partners.map((p) => block('paragraph', p))],
      ]),
    ],
  }))

  await upsertPage(payload, 'contact', (l) => ({
    title: copy[l].contactTitle,
    hero: { type: 'none' },
    layout: [
      {
        blockType: 'formBlock',
        form: formId,
        enableIntro: true,
        introContent: rich(block('heading', copy[l].contactH, 'h1'), block('paragraph', copy[l].contactP)),
      },
      columns('oneThird', [
        [block('heading', copy[l].emailLabel, 'h3'), block('paragraph', contact.email)],
        [block('heading', copy[l].phoneLabel, 'h3'), block('paragraph', contact.phone)],
        [
          block('heading', copy[l].addressLabel, 'h3'),
          block('paragraph', contact.building),
          block('paragraph', contact.street),
        ],
      ]),
    ],
  }))

  await upsertPage(payload, 'privacy', (l) => ({
    title: copy[l].privacyTitle,
    hero: { type: 'lowImpact', richText: rich(block('heading', copy[l].privacyH, 'h1')) },
    layout: [
      contentBlock(
        block('paragraph', copy[l].privacyP1),
        block('heading', copy[l].privacyH2, 'h2'),
        block('paragraph', copy[l].privacyP2),
        block('heading', copy[l].privacyH3, 'h2'),
        block('paragraph', copy[l].privacyP3),
      ),
    ],
  }))

  // Navigation --------------------------------------------------------------
  for (const l of ['en', 'sw'] as const) {
    const n = copy[l].nav
    await payload.updateGlobal({
      slug: 'header',
      locale: l,
      data: {
        navItems: [
          link(n.services, '/services'),
          link(n.projects, '/projects'),
          link(n.posts, '/posts'),
          link(n.about, '/about'),
          link(n.contact, '/contact'),
        ],
      } as never,
      context: { disableRevalidate: true },
    })
    await payload.updateGlobal({
      slug: 'footer',
      locale: l,
      data: { navItems: [link(n.about, '/about'), link(n.contact, '/contact'), link(n.privacy, '/privacy')] } as never,
      context: { disableRevalidate: true },
    })
  }

  payload.logger.info(`Done. Content is ${status}.`)
  process.exit(0)
}

main().catch((err) => {
  console.error(err?.message, JSON.stringify(err?.data?.errors ?? err?.cause?.errors, null, 1))
  process.exit(1)
})
