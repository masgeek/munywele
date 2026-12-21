import clsx from 'clsx'
import React from 'react'

import { siteName } from '@/utilities/siteConfig'

interface Props {
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
  /** Force the white logo (for the dark footer); otherwise the dark logo is swapped for white in dark mode. */
  onDark?: boolean
}

// Aspect ratios of the two SVGs (width / height).
const WIDTH = 842
const HEIGHT = 229

/* eslint-disable @next/next/no-img-element */
export const Logo = ({ className, loading = 'lazy', priority = 'low', onDark }: Props) => {
  const common = {
    alt: siteName,
    width: WIDTH,
    height: HEIGHT,
    loading,
    fetchPriority: priority,
    decoding: 'async' as const,
  }
  const size = 'h-10 w-auto'

  if (onDark) {
    return <img {...common} src="/brand/logo-white.svg" className={clsx(size, className)} />
  }

  return (
    <>
      <img {...common} src="/brand/logo.svg" className={clsx(size, 'dark:hidden', className)} />
      <img
        {...common}
        alt=""
        aria-hidden
        src="/brand/logo-white.svg"
        className={clsx(size, 'hidden dark:block', className)}
      />
    </>
  )
}
