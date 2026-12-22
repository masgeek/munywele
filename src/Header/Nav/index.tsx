'use client'

import React from 'react'

import type { Header as HeaderType } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import Link from 'next/link'
import { SearchIcon } from 'lucide-react'

import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { getDictionary } from '@/i18n/dictionary'
import { useLocale } from '@/providers/Locale'

export const HeaderNav: React.FC<{ data: HeaderType }> = ({ data }) => {
  const navItems = data?.navItems || []
  const locale = useLocale()
  const dict = getDictionary(locale)

  return (
    <nav className="flex flex-wrap gap-x-3 gap-y-2 items-center">
      {navItems.map(({ link }, i) => {
        return <CMSLink key={i} {...link} appearance="link" />
      })}
      <Link href={`/${locale}/search`}>
        <span className="sr-only">{dict.search}</span>
        <SearchIcon className="w-5 text-primary" />
      </Link>
      <LanguageSwitcher />
    </nav>
  )
}
