import Link from 'next/link'
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, ChevronDown, Download, FileText, Globe, MapPin, Phone, Search, UserRound } from 'lucide-react'
import { buildTaskMetadata } from '@/lib/seo'
import { CATEGORY_OPTIONS, normalizeCategory } from '@/lib/categories'
import { fetchPaginatedTaskPosts, buildPostUrl } from '@/lib/task-data'
import { dedupeUrls } from '@/editable/cards/PostCards'
import { getTaskConfig, type TaskKey } from '@/lib/site-config'
import type { SiteFeedPagination, SitePost } from '@/lib/site-connector'
import { taskPageMetadata } from '@/config/site.content'
import { taskPageVoices } from '@/editable/content/task-pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'

export const revalidate = 3

export const taskMetadata = (task: TaskKey, path: string) =>
  buildTaskMetadata(task, {
    path,
    title: taskPageMetadata[task]?.title,
    description: taskPageMetadata[task]?.description,
  })

const getContent = (post: SitePost) => post.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
const asText = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const images = Array.isArray(content.images) ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const image = asText(content.image) || asText(content.featuredImage) || asText(content.thumbnail)
  const logo = asText(content.logo)
  return dedupeUrls([...media, ...images, ...(isUrl(image) ? [image] : []), ...(isUrl(logo) ? [logo] : [])]).slice(0, 8)
}

const placeholder = '/placeholder.svg?height=900&width=1200'
const getImage = (post: SitePost) => getImages(post)[0] || placeholder
const getCategory = (post: SitePost, fallback: string) => asText(getContent(post).category) || post.tags?.[0] || fallback
const stripHtml = (value: string) => value
  .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/gi, ' ')
  .replace(/&amp;/gi, '&')
  .replace(/&lt;/gi, '<')
  .replace(/&gt;/gi, '>')
  .replace(/&quot;/gi, '"')
  .replace(/&#0?39;|&apos;/gi, "'")
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()
const getSummary = (post: SitePost) => stripHtml(post.summary || asText(getContent(post).description) || asText(getContent(post).excerpt) || asText(getContent(post).body))
const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}
const cleanDomain = (value: string) => value.replace(/^https?:\/\//, '').replace(/\/$/, '')

function authorOf(post: SitePost) {
  return post.authorName || 'Editorial Team'
}

function dateOf(post: SitePost) {
  if (!post.publishedAt) return ''
  try {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(post.publishedAt))
  } catch { return '' }
}

function pageHref(basePath: string, category: string, page: number) {
  const params = new URLSearchParams()
  if (category && category !== 'all') params.set('category', category)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `${basePath}?${query}` : basePath
}

const taskGrid: Record<TaskKey, string> = {
  article: 'grid gap-5 md:grid-cols-2 xl:grid-cols-3',
  listing: 'grid gap-4 xl:grid-cols-2',
  classified: 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3',
  image: 'columns-1 gap-4 [column-fill:_balance] sm:columns-2 xl:columns-3',
  sbm: 'grid gap-4 md:grid-cols-2 xl:grid-cols-3',
  pdf: 'grid gap-4 md:grid-cols-2 xl:grid-cols-3',
  profile: 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
}

const cardBase = 'group block rounded-md border border-[var(--editable-border)] bg-white transition duration-300 hover:-translate-y-0.5 hover:shadow-md'

export async function EditableTaskArchiveRoute({
  task,
  searchParams,
  basePath,
}: {
  task: TaskKey
  searchParams?: Promise<{ category?: string; page?: string }>
  basePath?: string
}) {
  const resolved = (await searchParams) || {}
  const page = Math.max(1, Math.floor(Number(resolved.page) || 1))
  const category = resolved.category ? normalizeCategory(resolved.category) : 'all'
  const taskConfig = getTaskConfig(task)
  const { posts, pagination } = await fetchPaginatedTaskPosts(task, { page, limit: 24, category })
  return <TaskArchiveView task={task} posts={posts} pagination={pagination} category={category} basePath={basePath || taskConfig?.route || `/${task}`} />
}

export function TaskArchiveView({ task, posts, pagination, category, basePath }: { task: TaskKey; posts: SitePost[]; pagination: SiteFeedPagination; category: string; basePath: string }) {
  const taskConfig = getTaskConfig(task)
  const voice = taskPageVoices[task]
  const theme = getTaskTheme(task)
  const page = pagination.page || 1
  const label = taskConfig?.label || task
  const categoryLabel = category === 'all' ? 'All categories' : CATEGORY_OPTIONS.find((item) => item.slug === category)?.name || category

  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="min-h-screen bg-[var(--slot4-page-bg)]">
        {/* Dark banner header — matches homepage hero style */}
        <header className="bg-[var(--slot4-dark-bg)] text-white">
          <div className="mx-auto max-w-[var(--editable-container)] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[var(--slot4-accent)]">
              <span>{theme.kicker}</span>
              <span className="text-white/40">&bull;</span>
              <span className="text-white/60">{label}</span>
            </div>
            <h1 className="editable-display mt-4 text-3xl font-bold leading-tight sm:text-4xl lg:text-[2.8rem]">
              {voice?.headline || `Browse ${label}`}
            </h1>
            <div className="mt-2 h-[3px] w-12 bg-[var(--slot4-accent)]" />
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/70">{voice?.description || theme.note}</p>

            {voice?.chips?.length ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {voice.chips.map((chip) => (
                  <span key={chip} className="rounded bg-white/10 px-3 py-1 text-xs font-bold text-white/80">{chip}</span>
                ))}
              </div>
            ) : null}
          </div>
        </header>

        {/* Filter bar */}
        <div className="border-b border-[var(--editable-border)] bg-white">
          <div className="mx-auto flex max-w-[var(--editable-container)] flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p className="text-sm text-gray-500">
              <span className="font-bold text-gray-900">{posts.length}</span> {posts.length === 1 ? 'post' : 'posts'} &middot; {categoryLabel}
            </p>
            <form action={basePath} className="flex items-center gap-2">
              <div className="relative">
                <select
                  name="category"
                  defaultValue={category}
                  className="h-9 appearance-none rounded border border-gray-300 bg-white pl-3 pr-9 text-sm font-medium text-gray-900 outline-none transition focus:border-[var(--slot4-accent)]"
                  aria-label={voice?.filterLabel || 'Filter category'}
                >
                  <option value="all">All categories</option>
                  {CATEGORY_OPTIONS.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              </div>
              <button className="h-9 rounded bg-[var(--slot4-accent)] px-4 text-sm font-bold text-white transition hover:brightness-110">Apply</button>
            </form>
          </div>
        </div>

        {/* Content grid */}
        <section className="mx-auto max-w-[var(--editable-container)] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          {posts.length ? (
            <div className={taskGrid[task]}>
              {posts.map((post, index) => <ArchivePostCard key={post.id || post.slug} post={post} task={task} basePath={basePath} index={index} />)}
            </div>
          ) : (
            <div className="mx-auto max-w-lg rounded-md border border-dashed border-[var(--editable-border)] bg-white px-8 py-14 text-center">
              <Search className="mx-auto h-7 w-7 text-gray-400" />
              <h2 className="editable-display mt-4 text-xl font-bold">Nothing here yet</h2>
              <p className="mt-2 text-sm text-gray-500">Try another category, or check back after new {label.toLowerCase()} are published.</p>
            </div>
          )}

          {posts.length ? (
            <nav className="mt-10 flex items-center justify-center gap-3 text-sm">
              {pagination.hasPrevPage ? <Link href={pageHref(basePath, category, page - 1)} className="rounded border border-[var(--editable-border)] bg-white px-5 py-2 font-bold transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]">Previous</Link> : null}
              <span className="rounded border border-[var(--editable-border)] bg-white px-5 py-2 font-medium text-gray-500">Page {page} of {pagination.totalPages || 1}</span>
              {pagination.hasNextPage ? <Link href={pageHref(basePath, category, page + 1)} className="rounded border border-[var(--editable-border)] bg-white px-5 py-2 font-bold transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]">Next</Link> : null}
            </nav>
          ) : null}
        </section>
      </main>
    </EditableSiteShell>
  )
}

function ArchivePostCard({ post, task, basePath, index }: { post: SitePost; task: TaskKey; basePath: string; index: number }) {
  const href = `${basePath}/${post.slug}` || buildPostUrl(task, post.slug)
  if (task === 'listing') return <ListingArchiveCard post={post} href={href} />
  if (task === 'classified') return <ClassifiedArchiveCard post={post} href={href} />
  if (task === 'image') return <ImageArchiveCard post={post} href={href} index={index} />
  if (task === 'sbm') return <BookmarkArchiveCard post={post} href={href} index={index} />
  if (task === 'pdf') return <PdfArchiveCard post={post} href={href} />
  if (task === 'profile') return <ProfileArchiveCard post={post} href={href} />
  return <ArticleArchiveCard post={post} href={href} index={index} />
}

function ArticleArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const image = getImage(post)
  const category = getCategory(post, 'Article')
  return (
    <Link href={href} className={`${cardBase} overflow-hidden`}>
      <div className="card-img-zoom relative aspect-[16/10] overflow-hidden bg-gray-200">
        <img src={image} alt="" className="h-full w-full object-cover" />
        <span className="absolute left-3 top-3 rounded bg-[var(--slot4-accent)] px-2 py-0.5 text-[10px] font-bold text-white">{category}</span>
      </div>
      <div className="p-4">
        <h2 className="editable-display line-clamp-2 text-base font-bold leading-snug">{post.title}</h2>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-gray-500">{getSummary(post)}</p>
        <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
          <span>{authorOf(post)}</span>
          {dateOf(post) ? <><span>&middot;</span><span>{dateOf(post)}</span></> : null}
        </div>
      </div>
    </Link>
  )
}

function ListingArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const logo = getImages(post)[0]
  const location = getField(post, ['location', 'address', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const website = getField(post, ['website', 'url'])
  return (
    <Link href={href} className={`${cardBase} flex items-center gap-4 p-4`}>
      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[var(--editable-border)] bg-gray-100">
        {logo ? <img src={logo} alt="" className="h-full w-full object-cover" /> : <BriefcaseBusiness className="h-7 w-7 text-gray-400" />}
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="editable-display truncate text-base font-bold">{post.title}</h2>
        <p className="mt-1 line-clamp-1 text-sm text-gray-500">{getSummary(post)}</p>
        <div className="mt-2 flex flex-wrap gap-3 text-xs font-medium text-gray-400">
          {location ? <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-[var(--slot4-accent)]" /> {location}</span> : null}
          {phone ? <span className="inline-flex items-center gap-1"><Phone className="h-3.5 w-3.5 text-[var(--slot4-accent)]" /> {phone}</span> : null}
          {website ? <span className="inline-flex items-center gap-1"><Globe className="h-3.5 w-3.5 text-[var(--slot4-accent)]" /> Website</span> : null}
        </div>
      </div>
      <ArrowUpRight className="h-5 w-5 shrink-0 text-gray-400 transition group-hover:text-[var(--slot4-accent)]" />
    </Link>
  )
}

function ClassifiedArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'type', 'availability'])
  return (
    <Link href={href} className={`${cardBase} flex flex-col p-4`}>
      <div className="flex items-start justify-between gap-3">
        <span className="editable-display text-2xl font-bold text-[var(--slot4-accent)]">{price || 'Open offer'}</span>
        {condition ? <span className="rounded bg-[var(--slot4-accent)] px-2 py-0.5 text-[10px] font-bold text-white">{condition}</span> : null}
      </div>
      <h2 className="editable-display mt-3 text-base font-bold leading-snug">{post.title}</h2>
      <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-gray-500">{getSummary(post)}</p>
      <div className="mt-3 flex items-center justify-between border-t border-[var(--editable-border)] pt-3 text-xs text-gray-400">
        <span>{location ? <><MapPin className="mr-1 inline h-3.5 w-3.5" /> {location}</> : 'Details inside'}</span>
        <ArrowUpRight className="h-4 w-4 text-[var(--slot4-accent)]" />
      </div>
    </Link>
  )
}

function ImageArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const image = getImage(post)
  return (
    <Link href={href} className="group mb-4 block break-inside-avoid overflow-hidden rounded-md border border-[var(--editable-border)] bg-white transition duration-300 hover:-translate-y-0.5 hover:shadow-md">
      <div className={`relative overflow-hidden ${index % 3 === 0 ? 'aspect-[3/4]' : 'aspect-[4/3]'}`}>
        <img src={image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-80 transition group-hover:opacity-100" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <h2 className="editable-display line-clamp-2 text-base font-bold leading-snug text-white">{post.title}</h2>
        </div>
      </div>
    </Link>
  )
}

function BookmarkArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const website = getField(post, ['website', 'url', 'link'])
  return (
    <Link href={href} className={`${cardBase} flex gap-3 p-4`}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-[var(--slot4-accent)] text-white">
        <Globe className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <span className="text-[10px] font-bold uppercase text-gray-400">Saved &middot; {String(index + 1).padStart(2, '0')}</span>
        <h2 className="editable-display mt-1 text-base font-bold leading-snug">{post.title}</h2>
        <p className="mt-1 line-clamp-2 text-sm text-gray-500">{getSummary(post)}</p>
        {website ? <p className="mt-2 truncate text-xs font-bold text-[var(--slot4-accent)]">{cleanDomain(website)}</p> : null}
      </div>
    </Link>
  )
}

function PdfArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const category = getCategory(post, 'Document')
  return (
    <Link href={href} className={`${cardBase} flex flex-col p-4`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded bg-[var(--slot4-accent)] text-white"><FileText className="h-5 w-5" /></div>
        <span className="rounded border border-[var(--editable-border)] px-2 py-0.5 text-[10px] font-bold uppercase text-gray-400">{category}</span>
      </div>
      <h2 className="editable-display mt-4 text-base font-bold leading-snug">{post.title}</h2>
      <p className="mt-2 line-clamp-2 flex-1 text-sm text-gray-500">{getSummary(post)}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[var(--slot4-accent)]">Open document <Download className="h-4 w-4" /></span>
    </Link>
  )
}

function ProfileArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const avatar = getImages(post)[0]
  const role = getField(post, ['role', 'designation', 'company', 'location'])
  return (
    <Link href={href} className={`${cardBase} flex flex-col items-center p-5 text-center`}>
      <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-[var(--editable-border)] bg-gray-100">
        {avatar ? <img src={avatar} alt="" className="h-full w-full object-cover" /> : <UserRound className="h-9 w-9 text-gray-400" />}
      </div>
      <h2 className="editable-display mt-4 text-base font-bold">{post.title}</h2>
      {role ? <p className="mt-1 text-xs font-bold uppercase text-[var(--slot4-accent)]">{role}</p> : null}
      <p className="mt-2 line-clamp-2 text-sm text-gray-500">{getSummary(post)}</p>
    </Link>
  )
}
