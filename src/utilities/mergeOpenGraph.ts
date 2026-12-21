import type { Metadata } from 'next'
import { getServerSideURL } from './getURL'
import { siteDescription, siteName } from './siteConfig'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description: siteDescription.en,
  images: [
    {
      url: `${getServerSideURL()}/og-default.png`,
    },
  ],
  siteName,
  title: siteName,
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
