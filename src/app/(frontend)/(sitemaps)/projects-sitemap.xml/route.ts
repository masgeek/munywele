import { getServerSideSitemap } from 'next-sitemap'

import { createCollectionSitemap } from '@/utilities/sitemap'

const getSitemap = createCollectionSitemap({
  collection: 'projects',
  prefix: '/projects',
  staticPaths: [],
  tag: 'projects-sitemap',
})

export async function GET() {
  const sitemap = await getSitemap()

  return getServerSideSitemap(sitemap)
}
