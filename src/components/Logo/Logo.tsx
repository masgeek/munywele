import clsx from 'clsx'
import React from 'react'

import { siteName } from '@/utilities/siteConfig'

interface Props {
  className?: string
  // Kept so existing call sites (header, footer) don't change; a text mark needs neither.
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
}

/**
 * Text wordmark. Replace with an <img> or SVG once a logo exists; every call
 * site goes through this component, so that is the only change needed.
 */
export const Logo = ({ className }: Props) => (
  <span
    className={clsx(
      'inline-flex items-baseline gap-0.5 text-2xl font-semibold tracking-tight text-primary',
      className,
    )}
  >
    {siteName}
    <span aria-hidden className="inline-block size-1.5 rounded-full bg-accent" />
  </span>
)
