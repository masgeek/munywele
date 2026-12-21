import type { Post, Project, Service, ArchiveBlock as ArchiveBlockProps } from '@/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import RichText from '@/components/RichText'

import { CollectionArchive } from '@/components/CollectionArchive'
import { defaultLocale, type Locale } from '@/i18n/config'

export const ArchiveBlock: React.FC<
  ArchiveBlockProps & {
    id?: string
    locale?: Locale
  }
> = async (props) => {
  const {
    id,
    categories,
    introContent,
    limit: limitFromProps,
    locale = defaultLocale,
    populateBy,
    relationTo: relationFromProps,
    selectedDocs,
  } = props

  const limit = limitFromProps || 3
  const relationTo = relationFromProps || 'posts'

  let posts: (Post | Project | Service)[] = []

  if (populateBy === 'collection') {
    const payload = await getPayload({ config: configPromise })

    const flattenedCategories = categories?.map((category) => {
      if (typeof category === 'object') return category.id
      else return category
    })

    // Services have no categories, so the category filter only applies to posts and projects.
    const useCategories = relationTo !== 'services'

    const fetchedPosts = await payload.find({
      collection: relationTo,
      // Respect collection access: without this the query runs with full privileges
      // and lists never-published drafts on public pages.
      overrideAccess: false,
      depth: 1,
      limit,
      locale,
      fallbackLocale: defaultLocale,
      ...(useCategories && flattenedCategories && flattenedCategories.length > 0
        ? {
            where: {
              categories: {
                in: flattenedCategories,
              },
            },
          }
        : {}),
    })

    posts = fetchedPosts.docs as (Post | Project | Service)[]
  } else {
    if (selectedDocs?.length) {
      const filteredSelectedPosts = selectedDocs.map((post) => {
        if (typeof post.value === 'object') return post.value
      }) as Post[]

      posts = filteredSelectedPosts
    }
  }

  return (
    <div className="my-16" id={`block-${id}`}>
      {introContent && (
        <div className="container mb-16">
          <RichText className="ms-0 max-w-[48rem]" data={introContent} enableGutter={false} />
        </div>
      )}
      <CollectionArchive posts={posts} relationTo={relationTo} />
    </div>
  )
}
