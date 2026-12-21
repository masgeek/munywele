'use client'

import { localeLabels, localizePath, locales, stripLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionary'
import { useLocale } from '@/providers/Locale'
import { cn } from '@/utilities/ui'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

/** Links to the same page in every other language. */
export const LanguageSwitcher: React.FC<{ className?: string }> = ({ className }) => {
  const current = useLocale()
  const pathname = usePathname()
  const dict = getDictionary(current)
  const path = stripLocale(pathname || '/')

  return (
    <nav aria-label={dict.language} className={cn('flex items-center gap-2 text-sm', className)}>
      {locales.map((locale) => (
        <Link
          aria-current={locale === current ? 'true' : undefined}
          className={cn(locale === current ? 'font-semibold underline' : 'opacity-70 hover:opacity-100')}
          hrefLang={locale}
          href={localizePath(locale, path)}
          key={locale}
          lang={locale}
          title={localeLabels[locale]}
        >
          {locale.toUpperCase()}
        </Link>
      ))}
    </nav>
  )
}
