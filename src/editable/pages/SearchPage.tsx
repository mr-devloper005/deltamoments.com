import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Filter, Search } from 'lucide-react'
import { buildPageMetadata } from '@/lib/seo'
import { fetchSiteFeed } from '@/lib/site-connector'
import { getPostTaskKey } from '@/lib/task-data'
import { getMockPostsForTask } from '@/lib/mock-posts'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { toPlainText, getEditablePostImage } from '@/editable/cards/PostCards'
import { pagesContent } from '@/editable/content/pages.content'

export const revalidate = 3

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/search',
    title: pagesContent.search.metadata.title,
    description: pagesContent.search.metadata.description,
  })
}

const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ')
const compactText = (value: unknown) => typeof value === 'string' ? stripHtml(value).replace(/\s+/g, ' ').trim().toLowerCase() : ''
const getContent = (post: SitePost) => post.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
const getImage = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.find((item) => typeof item?.url === 'string')?.url : ''
  const images = Array.isArray(content.images) ? content.images.find((item) => typeof item === 'string') as string | undefined : ''
  return media || compactRaw(content.featuredImage) || compactRaw(content.image) || compactRaw(content.thumbnail) || images || ''
}
const compactRaw = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const summaryOf = (post: SitePost) => {
  const content = getContent(post)
  return toPlainText(
    (typeof post.summary === 'string' && post.summary) ||
    compactRaw(content.description) ||
    compactRaw(content.excerpt) ||
    compactRaw(content.body) ||
    '',
  )
}

const matches = (post: SitePost, query: string, category: string, task: string) => {
  const content = getContent(post)
  const typeText = compactText(content.type)
  if (typeText === 'comment') return false
  const derivedTask = getPostTaskKey(post) || typeText
  if (task && derivedTask !== task) return false
  const categoryText = compactText(content.category)
  const tagsText = compactText(Array.isArray(post.tags) ? post.tags.join(' ') : '')
  if (category && !(categoryText || tagsText).includes(category)) return false
  if (!query) return true
  return [post.title, post.summary, content.description, content.body, content.excerpt, content.category, Array.isArray(post.tags) ? post.tags.join(' ') : '']
    .some((value) => compactText(value).includes(query))
}

function categoryOf(post: SitePost) {
  const content = getContent(post)
  return (typeof content.category === 'string' && content.category) || post.tags?.[0] || ''
}

function authorOf(post: SitePost) {
  return post.authorName || 'Editorial Team'
}

function dateOf(post: SitePost) {
  if (!post.publishedAt) return ''
  try {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(post.publishedAt))
  } catch { return '' }
}

function SearchResultCard({ post, index }: { post: SitePost; index: number }) {
  const task = getPostTaskKey(post) as TaskKey | null
  const taskRoute = SITE_CONFIG.tasks.find((item) => item.key === task)?.route
  const href = `${taskRoute || `/${task || 'article'}`}/${post.slug}`
  const image = getImage(post)
  const summary = summaryOf(post)
  const taskLabel = SITE_CONFIG.tasks.find((item) => item.key === task)?.label || 'Post'

  return (
    <Link href={href} className="group block overflow-hidden rounded-md border border-[var(--editable-border)] bg-white transition hover:-translate-y-0.5 hover:shadow-md">
      {image ? (
        <div className="card-img-zoom relative aspect-[16/10] overflow-hidden bg-gray-200">
          <img src={image} alt="" className="h-full w-full object-cover" />
          {categoryOf(post) ? (
            <span className="absolute left-3 top-3 rounded bg-[var(--slot4-accent)] px-2 py-0.5 text-[10px] font-bold text-white">{categoryOf(post)}</span>
          ) : null}
        </div>
      ) : null}
      <div className="p-4">
        <span className="inline-block rounded bg-gray-200 px-2 py-0.5 text-[10px] font-bold uppercase text-gray-600">{taskLabel}</span>
        <h2 className="mt-2 line-clamp-2 text-lg font-bold leading-snug text-gray-900 group-hover:text-[var(--slot4-accent)]">{post.title}</h2>
        {summary ? <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-gray-600">{summary}</p> : null}
        <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
          <span>{authorOf(post)}</span>
          {dateOf(post) ? <><span>&middot;</span><span>{dateOf(post)}</span></> : null}
        </div>
      </div>
    </Link>
  )
}

export default async function SearchPage({ searchParams }: { searchParams?: Promise<{ q?: string; category?: string; task?: string; master?: string }> }) {
  const resolved = (await searchParams) || {}
  const query = (resolved.q || '').trim()
  const normalized = query.toLowerCase()
  const category = (resolved.category || '').trim().toLowerCase()
  const task = (resolved.task || '').trim().toLowerCase()
  const useMaster = resolved.master !== '0'
  const feed = await fetchSiteFeed(useMaster ? 1000 : 300, useMaster ? { fresh: true, category: category || undefined, task: task || undefined } : undefined)
  const posts = feed?.posts?.length ? feed.posts : useMaster ? [] : SITE_CONFIG.tasks.filter((item) => item.enabled).flatMap((item) => getMockPostsForTask(item.key))
  const results = posts.filter((post) => matches(post, normalized, category, task)).slice(0, normalized ? 80 : 36)
  const enabledTasks = SITE_CONFIG.tasks.filter((item) => item.enabled)

  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-page-bg)]">
        <section className="mx-auto max-w-[var(--editable-container)] px-4 py-8 sm:px-6 lg:px-8">
          {/* Search header */}
          <div className="rounded-md border border-[var(--editable-border)] bg-white p-6">
            <div className="grid gap-6 md:grid-cols-[1fr_1.2fr]">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--slot4-accent)]">{pagesContent.search.hero.badge}</span>
                <h1 className="editable-display mt-3 text-3xl font-bold sm:text-4xl">{pagesContent.search.hero.title}</h1>
                <div className="mt-1 h-[3px] w-12 bg-[var(--slot4-accent)]" />
                <p className="mt-4 text-sm leading-7 text-[var(--slot4-muted-text)]">{pagesContent.search.hero.description}</p>
              </div>
              <form action="/search" className="self-end rounded-md border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] p-4">
                <input type="hidden" name="master" value="1" />
                <div className="flex items-center gap-2 rounded border border-gray-300 bg-white px-3 py-2">
                  <Search className="h-5 w-5 text-gray-400" />
                  <input name="q" defaultValue={query} placeholder={pagesContent.search.hero.placeholder} className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-2 rounded border border-gray-300 bg-white px-3 py-2">
                    <Filter className="h-4 w-4 text-gray-400" />
                    <input name="category" defaultValue={category} placeholder="Category" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
                  </div>
                  <select name="task" defaultValue={task} className="rounded border border-gray-300 bg-white px-3 py-2 text-sm outline-none">
                    <option value="">All content types</option>
                    {enabledTasks.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
                  </select>
                </div>
                <button className="mt-3 w-full rounded bg-[var(--slot4-accent)] py-2.5 text-sm font-bold text-white transition hover:brightness-110" type="submit">Search</button>
              </form>
            </div>
          </div>

          {/* Results */}
          <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-gray-500">{results.length} results</p>
              <h2 className="mt-1 text-xl font-bold">{query ? `Results for "${query}"` : pagesContent.search.resultsTitle}</h2>
              <div className="mt-1 h-[3px] w-8 bg-[var(--slot4-accent)]" />
            </div>
            <Link href="/article" className="flex items-center gap-1 rounded border border-[var(--editable-border)] bg-white px-4 py-2 text-sm font-bold transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]">Browse Latest <ArrowRight className="h-4 w-4" /></Link>
          </div>

          {results.length ? (
            <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {results.map((post, index) => <SearchResultCard key={post.id || post.slug} post={post} index={index} />)}
            </div>
          ) : (
            <div className="mt-6 rounded-md border border-dashed border-[var(--editable-border)] bg-white p-10 text-center">
              <p className="text-xl font-bold">No matching posts found.</p>
              <p className="mt-2 text-sm text-gray-500">Try a different keyword, content type, or category.</p>
            </div>
          )}
        </section>
      </main>
    </EditableSiteShell>
  )
}
