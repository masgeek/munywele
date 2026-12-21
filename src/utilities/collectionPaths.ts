/** Public URL prefix per collection, relative to the locale segment. */
export const collectionPrefix: Record<string, string> = {
  pages: '',
  posts: '/posts',
  projects: '/projects',
  services: '/services',
}

/** `/posts/my-slug`, `/projects/my-slug`, or `/my-slug` for pages. */
export const docPath = (relationTo: string, slug: string): string =>
  `${collectionPrefix[relationTo] ?? `/${relationTo}`}/${slug}`
