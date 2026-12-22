'use client'

import Script from 'next/script'
import React, { createContext, useContext, useEffect, useId, useRef } from 'react'

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string
      reset: (id?: string) => void
      remove: (id?: string) => void
    }
  }
}

const SiteKeyContext = createContext<string | undefined>(undefined)

/** Hands the site key from the server to the forms. */
export const TurnstileProvider: React.FC<{ children: React.ReactNode; siteKey?: string }> = ({
  children,
  siteKey,
}) => <SiteKeyContext.Provider value={siteKey}>{children}</SiteKeyContext.Provider>

/** True when a Turnstile site key is configured; forms skip the widget otherwise. */
export const useTurnstileEnabled = () => Boolean(useContext(SiteKeyContext))

export type TurnstileHandle = { reset: () => void }

type Props = {
  onToken: (token: string | null) => void
  handleRef?: React.MutableRefObject<TurnstileHandle | null>
  locale?: string
}

export const Turnstile: React.FC<Props> = ({ onToken, handleRef, locale }) => {
  const siteKey = useContext(SiteKeyContext)
  const container = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | undefined>(undefined)
  const id = useId()
  const onTokenRef = useRef(onToken)
  onTokenRef.current = onToken

  useEffect(() => {
    if (!siteKey) return
    let cancelled = false

    const mount = () => {
      if (cancelled || !container.current || !window.turnstile || widgetId.current) return
      widgetId.current = window.turnstile.render(container.current, {
        sitekey: siteKey,
        language: locale === 'sw' ? 'sw' : 'en',
        callback: (token: string) => onTokenRef.current(token),
        'expired-callback': () => onTokenRef.current(null),
        'error-callback': () => onTokenRef.current(null),
      })
    }

    if (window.turnstile) mount()
    else window.addEventListener('turnstile-ready', mount, { once: true })

    if (handleRef) {
      handleRef.current = {
        reset: () => {
          onTokenRef.current(null)
          window.turnstile?.reset(widgetId.current)
        },
      }
    }

    return () => {
      cancelled = true
      window.removeEventListener('turnstile-ready', mount)
      if (widgetId.current) window.turnstile?.remove(widgetId.current)
      widgetId.current = undefined
    }
  }, [handleRef, locale, siteKey])

  if (!siteKey) return null

  return (
    <>
      <Script
        id={`turnstile-${id}`}
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={() => {
          window.dispatchEvent(new Event('turnstile-ready'))
        }}
        onReady={() => {
          window.dispatchEvent(new Event('turnstile-ready'))
        }}
      />
      <div ref={container} />
    </>
  )
}
