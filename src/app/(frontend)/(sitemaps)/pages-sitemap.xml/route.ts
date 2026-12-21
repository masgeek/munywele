import { getServerSideSitemap } from 'next-sitemap'

import { createCollectionSitemap } from '@/utilities/sitemap'

const getSitemap = createCollectionSitemap({
  collection: 'pages',
  prefix: '',
  staticPaths: ['/search', '/posts', '/projects', '/services'],
  tag: 'pages-sitemap',
})

export async function GET() {
  const sitemap = await getSitemap()

  return getServerSideSitemap(sitemap)
}
