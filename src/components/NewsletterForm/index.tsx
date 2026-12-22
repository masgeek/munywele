'use client'

import React, { useRef, useState } from 'react'

import { Turnstile, useTurnstileEnabled, type TurnstileHandle } from '@/components/Turnstile'
import { getDictionary } from '@/i18n/dictionary'
import { useLocale } from '@/providers/Locale'
import { getClientSideURL } from '@/utilities/getURL'

type State = 'idle' | 'sending' | 'done' | 'error'

export const NewsletterForm: React.FC = () => {
  const locale = useLocale()
  const dict = getDictionary(locale)
  const [email, setEmail] = useState('')
  const [token, setToken] = useState<string | null>(null)
  const [state, setState] = useState<State>('idle')
  const turnstileRef = useRef<TurnstileHandle | null>(null)
  const turnstileEnabled = useTurnstileEnabled()

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (turnstileEnabled && !token) {
      setState('error')
      return
    }
    setState('sending')
    try {
      const res = await fetch(`${getClientSideURL()}/api/subscribe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'x-turnstile-token': token } : {}),
        },
        body: JSON.stringify({ email, locale }),
      })
      if (!res.ok) throw new Error(String(res.status))
      setState('done')
      setEmail('')
    } catch {
      setState('error')
      turnstileRef.current?.reset()
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-md" noValidate>
      <p className="font-medium">{dict.newsletterTitle}</p>
      <p className="mt-1 text-sm opacity-80">{dict.newsletterHelp}</p>
      {state === 'done' ? (
        <p role="status" className="mt-4 text-sm">
          {dict.subscribed}
        </p>
      ) : (
        <>
          <div className="mt-4 flex gap-2">
            <label className="sr-only" htmlFor="newsletter-email">
              {dict.emailAddress}
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={dict.emailAddress}
              className="min-w-0 flex-1 rounded-md border border-current/30 bg-transparent px-3 py-2 text-sm placeholder:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            />
            <button
              type="submit"
              disabled={state === 'sending'}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
            >
              {dict.subscribe}
            </button>
          </div>
          <div className="mt-3">
            <Turnstile onToken={setToken} handleRef={turnstileRef} locale={locale} />
          </div>
          {state === 'error' && (
            <p role="alert" className="mt-3 text-sm">
              {dict.subscribeError}
            </p>
          )}
        </>
      )}
    </form>
  )
}
