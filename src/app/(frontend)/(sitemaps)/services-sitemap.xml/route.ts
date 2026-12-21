import { getServerSideSitemap } from 'next-sitemap'

import { createCollectionSitemap } from '@/utilities/sitemap'

const getSitemap = createCollectionSitemap({
  collection: 'services',
  prefix: '/services',
  staticPaths: [],
  tag: 'services-sitemap',
})

export async function GET() {
  const sitemap = await getSitemap()

  return getServerSideSitemap(sitemap)
}
