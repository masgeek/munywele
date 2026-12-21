export const locales = ['en', 'sw'] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'en'

export const localeLabels: Record<Locale, string> = {
  en: 'English',
  sw: 'Kiswahili',
}

export const localeCookie = 'NEXT_LOCALE'

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (locales as readonly string[]).includes(value)

// Routes that live outside the [locale] segment.
const unlocalizedRoots = ['admin', 'api', 'next']

const isExternal = (path: string) =>
  /^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(path) // http:, mailto:, tel:, //host, #anchor

/** Removes a leading `/en` or `/sw` segment from a pathname. */
export const stripLocale = (pathname: string): string => {
  const [, first, ...rest] = pathname.split('/')
  if (isLocale(first)) return '/' + rest.join('/')
  return pathname || '/'
}

/**
 * Prefixes an internal path with the locale, e.g. `/projects` -> `/sw/projects`.
 * External URLs, anchors and already-prefixed paths are returned unchanged.
 */
export const localizePath = (locale: Locale, path: string): string => {
  if (!path || isExternal(path)) return path

  const [pathOnly, ...queryParts] = path.split(/(?=[?#])/)
  const suffix = queryParts.join('')
  const normalized = pathOnly.startsWith('/') ? pathOnly : `/${pathOnly}`
  const first = normalized.split('/')[1]

  if (isLocale(first) || unlocalizedRoots.includes(first)) return normalized + suffix

  return `/${locale}${normalized === '/' ? '' : normalized}${suffix}`
}

/** Picks the best supported locale from an Accept-Language header. */
export const matchLocale = (acceptLanguage: string | null | undefined): Locale => {
  if (!acceptLanguage) return defaultLocale

  const requested = acceptLanguage
    .split(',')
    .map((part) => {
      const [tag, q] = part.trim().split(';q=')
      return { tag: tag.toLowerCase(), q: q ? Number(q) : 1 }
    })
    .filter(({ q }) => !Number.isNaN(q))
    .sort((a, b) => b.q - a.q)

  for (const { tag } of requested) {
    const primary = tag.split('-')[0]
    if (isLocale(primary)) return primary
  }

  return defaultLocale
}
