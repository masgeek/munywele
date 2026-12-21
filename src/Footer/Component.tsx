import { getCachedGlobal } from '@/utilities/getGlobals'
import Link from 'next/link'
import React from 'react'

import { CMSLink } from '@/components/Link'
import { Logo } from '@/components/Logo/Logo'
import { NewsletterForm } from '@/components/NewsletterForm'
import { getDictionary } from '@/i18n/dictionary'
import type { Locale } from '@/i18n/config'
import { ThemeSelector } from '@/providers/Theme/ThemeSelector'
import { legalName } from '@/utilities/siteConfig'

export async function Footer({ locale }: { locale: Locale }) {
  const footerData = await getCachedGlobal('footer', 1, locale)()
  const dict = getDictionary(locale)
  const navItems = footerData?.navItems || []

  return (
    <footer className="mt-auto bg-primary text-primary-foreground">
      <div className="container grid gap-10 py-12 md:grid-cols-2">
        <div className="space-y-4">
          <Link className="inline-flex" href={`/${locale}`}>
            <Logo onDark />
          </Link>
          <p className="max-w-sm text-sm opacity-80">{dict.footerTagline}</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 pt-2">
            {navItems.map(({ link }, i) => (
              <CMSLink className="text-primary-foreground" key={i} {...link} />
            ))}
          </nav>
        </div>
        <NewsletterForm />
      </div>
      <div className="border-t border-primary-foreground/20">
        <div className="container flex flex-col gap-3 py-5 text-sm opacity-80 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {legalName}. {dict.allRightsReserved}
          </p>
          <ThemeSelector />
        </div>
      </div>
    </footer>
  )
}
