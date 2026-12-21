'use client'

import React, { createContext, useContext } from 'react'

import { defaultLocale, type Locale } from '@/i18n/config'

const LocaleContext = createContext<Locale>(defaultLocale)

export const LocaleProvider: React.FC<{ children: React.ReactNode; locale: Locale }> = ({
  children,
  locale,
}) => <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>

export const useLocale = (): Locale => useContext(LocaleContext)
