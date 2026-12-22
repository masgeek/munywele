import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { TurnstileProvider } from '@/components/Turnstile'
import { runtimeEnv } from '@/utilities/runtimeEnv'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionary'
import { Providers } from '@/providers'
import { LocaleProvider } from '@/providers/Locale'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'

import './globals.css'
import { getServerSideURL } from '@/utilities/getURL'
import { JsonLd } from '@/components/JsonLd'
import { NewsletterNotice } from '@/components/NewsletterNotice'
import { siteDescription, siteName } from '@/utilities/siteConfig'

// Rendered per request, so the Docker image builds without a database and takes its
// settings from the container's environment.
export const dynamic = 'force-dynamic'

type Args = {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

export default async function RootLayout({ children, params }: Args) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const { isEnabled } = await draftMode()

  return (
    <html
      className={cn(GeistSans.variable, GeistMono.variable)}
      lang={locale}
      suppressHydrationWarning
    >
      <head>
        <InitTheme />
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
      </head>
      <body>
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'ProfessionalService',
            name: siteName,
            url: getServerSideURL(),
            description: siteDescription[locale],
            areaServed: 'KE',
            availableLanguage: ['en', 'sw'],
          }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-foreground"
        >
          {getDictionary(locale).skipToContent}
        </a>
        <TurnstileProvider siteKey={runtimeEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY')}>
          <Providers>
            <LocaleProvider locale={locale}>
              <AdminBar
                adminBarProps={{
                  preview: isEnabled,
                }}
              />

              <NewsletterNotice />
              <Header locale={locale} />
              <main id="main" className="contents">
                {children}
              </main>
              <Footer locale={locale} />
            </LocaleProvider>
          </Providers>
        </TurnstileProvider>
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  openGraph: mergeOpenGraph(),
  twitter: {
    card: 'summary_large_image',
  },
}
