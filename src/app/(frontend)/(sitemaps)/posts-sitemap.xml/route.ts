import { getServerSideSitemap } from 'next-sitemap'

import { createCollectionSitemap } from '@/utilities/sitemap'

const getSitemap = createCollectionSitemap({
  collection: 'posts',
  prefix: '/posts',
  staticPaths: [],
  tag: 'posts-sitemap',
})

export async function GET() {
  const sitemap = await getSitemap()

  return getServerSideSitemap(sitemap)
}
