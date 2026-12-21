import { revalidatePath } from 'next/cache'

import { localizePath, locales } from '@/i18n/config'

/** Revalidates a public path (without locale prefix) in every language. */
export const revalidateLocalized = (path: string) => {
  for (const locale of locales) {
    revalidatePath(localizePath(locale, path))
  }
}
