import Link from 'next/link'
import {
  ArrowRight, ChevronLeft, ChevronRight, ChevronUp, ChevronDown as ChevDown,
  Clock, Eye, FileText, MessageSquare, Search, TrendingUp,
} from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { HomeTimeSection } from '@/lib/task-data'
import type { TaskKey } from '@/lib/site-config'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { getEditablePostImage, postHref, toPlainText } from '@/editable/cards/PostCards'
import { EditableHeroCollage } from '@/editable/sections/EditableHeroCollage'

type HomeSectionProps = {
  primaryTask: TaskKey
  primaryRoute: string
  posts: SitePost[]
  timeSections: HomeTimeSection[]
}

function getExcerpt(post?: SitePost | null, limit = 130) {
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  const raw =
    (typeof content.description === 'string' && content.description) ||
    (typeof content.summary === 'string' && content.summary) ||
    (typeof post?.summary === 'string' && post.summary) ||
    (typeof content.body === 'string' && content.body) ||
    (typeof content.excerpt === 'string' && content.excerpt) ||
    ''
  const clean = toPlainText(raw)
  return clean.length > limit ? `${clean.slice(0, limit).trim()}...` : clean
}

function categoryOf(post?: SitePost | null) {
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  return (typeof content.category === 'string' && content.category) || post?.tags?.[0] || ''
}

function authorOf(post?: SitePost | null) {
  return post?.authorName || 'Editorial Team'
}

function dateOf(post?: SitePost | null) {
  if (!post?.publishedAt) return ''
  try {
    return new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(post.publishedAt))
  } catch {
    return ''
  }
}

const container = 'mx-auto w-full max-w-[var(--editable-container)] px-4 sm:px-6 lg:px-8'

function latestPostImages(posts: SitePost[], max = 8) {
  const seen = new Set<string>()
  const out: string[] = []
  for (const post of posts) {
    const img = getEditablePostImage(post)
    if (!img || img.includes('placeholder') || seen.has(img)) continue
    seen.add(img)
    out.push(img)
    if (out.length >= max) break
  }
  return out
}

function dedupePosts(posts: SitePost[]) {
  const seen = new Set<string>()
  const out: SitePost[] = []
  for (const post of posts) {
    const key = post.slug || post.id || post.title
    if (!key || seen.has(key)) continue
    seen.add(key)
    out.push(post)
  }
  return out
}

/* ========================= Flash Story Ticker ========================= */
function FlashTicker({ posts, primaryTask, primaryRoute }: { posts: SitePost[]; primaryTask: TaskKey; primaryRoute: string }) {
  const items = posts.slice(0, 10)
  if (!items.length) return null

  return (
    <div className="border-b border-[var(--editable-border)] bg-white">
      <div className={`flex items-center ${container}`}>
        <span className="flex shrink-0 items-center gap-2 bg-[var(--slot4-accent)] px-4 py-2.5 text-sm font-bold text-white">
          <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-white" />
          FLASH STORY
        </span>
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="ticker-animate flex items-center whitespace-nowrap">
            {[...items, ...items].map((post, i) => (
              <Link
                key={`${post.slug}-${i}`}
                href={postHref(primaryTask, post, primaryRoute)}
                className="inline-flex items-center gap-3 px-6 py-2.5 text-sm font-medium text-gray-700 transition hover:text-[var(--slot4-accent)]"
              >
                {getEditablePostImage(post) && !getEditablePostImage(post).includes('placeholder') ? (
                  <img src={getEditablePostImage(post)} alt="" className="h-6 w-6 rounded object-cover" />
                ) : null}
                <span className="max-w-[300px] truncate">{post.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ========================= Hero: Main Story + Editor's Picks + Trending ========================= */
export function EditableHomeHero({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = dedupePosts([...posts, ...timeSections.flatMap((s) => s.posts)])
  const mainPost = pool[0]
  const editorPicks = pool.slice(1, 3)
  const trending = pool.slice(3, 8)

  return (
    <section>
      <FlashTicker posts={pool} primaryTask={primaryTask} primaryRoute={primaryRoute} />

      <div className="bg-white">
        <div className={`grid gap-5 py-6 lg:grid-cols-[1fr_340px_280px] ${container}`}>
          {/* Main Story */}
          <div>
            <h2 className="mb-4 text-xl font-bold text-gray-900">
              Main Story
              <span className="ml-2 inline-flex gap-1">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded border border-gray-300 text-gray-400"><ChevronLeft className="h-4 w-4" /></span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded border border-gray-300 text-gray-400"><ChevronRight className="h-4 w-4" /></span>
              </span>
            </h2>
            {mainPost ? (
              <Link href={postHref(primaryTask, mainPost, primaryRoute)} className="group block">
                <div className="card-img-zoom relative aspect-[16/9] overflow-hidden rounded-md bg-gray-200">
                  <img
                    src={getEditablePostImage(mainPost)}
                    alt={mainPost.title}
                    className="h-full w-full object-cover"
                    loading="eager"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  {categoryOf(mainPost) ? (
                    <span className="absolute left-4 top-4 rounded bg-[var(--slot4-accent)] px-3 py-1 text-xs font-bold text-white">
                      {categoryOf(mainPost)}
                    </span>
                  ) : null}
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="text-2xl font-bold leading-tight text-white drop-shadow-lg sm:text-3xl">
                      {mainPost.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-white/80">{getExcerpt(mainPost, 180)}</p>
                    <div className="mt-3 flex items-center gap-3 text-xs text-white/70">
                      <span>{authorOf(mainPost)}</span>
                      {dateOf(mainPost) ? <><span>&middot;</span><span>{dateOf(mainPost)}</span></> : null}
                    </div>
                  </div>
                </div>
              </Link>
            ) : null}
          </div>

          {/* Editor's Picks */}
          <div>
            <h2 className="mb-4 text-xl font-bold text-gray-900">
              Editor&rsquo;s Picks
              <span className="ml-1 inline-block h-[3px] w-8 translate-y-[-2px] bg-[var(--slot4-accent)]" />
            </h2>
            <div className="grid gap-4">
              {editorPicks.map((post) => (
                <Link key={post.slug || post.id} href={postHref(primaryTask, post, primaryRoute)} className="group block">
                  <div className="card-img-zoom relative aspect-[16/10] overflow-hidden rounded-md bg-gray-200">
                    <img src={getEditablePostImage(post)} alt={post.title} className="h-full w-full object-cover" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    {categoryOf(post) ? (
                      <span className="absolute left-3 top-3 rounded bg-[var(--slot4-accent)] px-2 py-0.5 text-[10px] font-bold text-white">{categoryOf(post)}</span>
                    ) : null}
                    <div className="absolute inset-x-0 bottom-0 p-3">
                      <h4 className="line-clamp-2 text-sm font-bold leading-snug text-white">{post.title}</h4>
                      <p className="mt-1 text-[11px] text-white/60">{authorOf(post)} &middot; {dateOf(post)}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Trending Story */}
          <div>
            <h2 className="mb-4 flex items-center justify-between text-xl font-bold text-gray-900">
              Trending Story
              <span className="flex gap-0.5">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-gray-300 text-gray-400"><ChevronUp className="h-3.5 w-3.5" /></span>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-gray-300 text-gray-400"><ChevDown className="h-3.5 w-3.5" /></span>
              </span>
            </h2>
            <div className="grid gap-3">
              {trending.map((post, i) => (
                <Link key={post.slug || post.id} href={postHref(primaryTask, post, primaryRoute)} className="group flex gap-3">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-gray-200">
                    <img src={getEditablePostImage(post)} alt="" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" loading="lazy" />
                    <span className="absolute bottom-1 left-1 flex h-5 w-5 items-center justify-center rounded bg-[var(--slot4-accent)] text-[10px] font-bold text-white">{i + 1}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    {categoryOf(post) ? (
                      <span className="text-[10px] font-bold uppercase text-[var(--slot4-accent)]">{categoryOf(post)}</span>
                    ) : null}
                    <h4 className="line-clamp-2 text-sm font-bold leading-snug text-gray-800 group-hover:text-[var(--slot4-accent)]">{post.title}</h4>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ========================= Featured Story Row ========================= */
export function EditableStoryRail({ primaryTask, primaryRoute, posts }: HomeSectionProps) {
  const featured = posts.slice(0, 5)
  if (!featured.length) return null

  return (
    <section className="bg-white">
      <div className={`py-8 ${container}`}>
        <h2 className="mb-5 text-xl font-bold text-gray-900">
          Featured Story
          <span className="ml-1 inline-block h-[3px] w-8 translate-y-[-2px] bg-[var(--slot4-accent)]" />
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {featured.map((post) => (
            <Link key={post.slug || post.id} href={postHref(primaryTask, post, primaryRoute)} className="group block">
              <div className="card-img-zoom relative aspect-[4/3] overflow-hidden rounded-md bg-gray-200">
                <img src={getEditablePostImage(post)} alt={post.title} className="h-full w-full object-cover" loading="lazy" />
                {categoryOf(post) ? (
                  <span className="absolute left-2 top-2 rounded bg-[var(--slot4-accent)] px-2 py-0.5 text-[10px] font-bold text-white">{categoryOf(post)}</span>
                ) : null}
              </div>
              <h3 className="mt-2 line-clamp-2 text-sm font-bold leading-snug text-gray-800 group-hover:text-[var(--slot4-accent)]">
                {post.title}
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                {authorOf(post)} &middot; {dateOf(post)}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ========================= Article Grid + Sidebar ========================= */
function ArticleCard({ post, href, showExcerpt = false }: { post: SitePost; href: string; showExcerpt?: boolean }) {
  return (
    <Link href={href} className="group block overflow-hidden rounded-md border border-[var(--editable-border)] bg-white transition hover:shadow-md">
      <div className="card-img-zoom relative aspect-[16/10] overflow-hidden bg-gray-200">
        <img src={getEditablePostImage(post)} alt={post.title} className="h-full w-full object-cover" loading="lazy" />
        {categoryOf(post) ? (
          <span className="absolute left-3 top-3 rounded bg-[var(--slot4-accent)] px-2 py-0.5 text-[10px] font-bold text-white">{categoryOf(post)}</span>
        ) : null}
      </div>
      <div className="p-4">
        <h3 className="line-clamp-2 text-base font-bold leading-snug text-gray-900 group-hover:text-[var(--slot4-accent)]">
          {post.title}
        </h3>
        {showExcerpt ? (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-gray-600">{getExcerpt(post, 160)}</p>
        ) : null}
        <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
          <span>{authorOf(post)}</span>
          {dateOf(post) ? <><span>&middot;</span><span>{dateOf(post)}</span></> : null}
        </div>
        <span className="mt-2 inline-block text-sm font-bold text-[var(--slot4-accent)]">Read More</span>
      </div>
    </Link>
  )
}

function SidebarCard({ post, href }: { post: SitePost; href: string }) {
  return (
    <Link href={href} className="group block overflow-hidden rounded-md border border-[var(--editable-border)] bg-white transition hover:shadow-md">
      <div className="card-img-zoom relative aspect-[16/9] overflow-hidden bg-gray-200">
        <img src={getEditablePostImage(post)} alt={post.title} className="h-full w-full object-cover" loading="lazy" />
        {categoryOf(post) ? (
          <span className="absolute left-2 top-2 rounded bg-[var(--slot4-accent)] px-2 py-0.5 text-[10px] font-bold text-white">{categoryOf(post)}</span>
        ) : null}
      </div>
      <div className="p-3">
        <h4 className="line-clamp-2 text-sm font-bold leading-snug text-gray-900 group-hover:text-[var(--slot4-accent)]">{post.title}</h4>
        <p className="mt-1 text-xs text-gray-500">{authorOf(post)} &middot; {dateOf(post)}</p>
      </div>
    </Link>
  )
}

export function EditableMagazineSplit({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = dedupePosts([...posts, ...timeSections.flatMap((s) => s.posts)])
  const gridPosts = pool.slice(5, 14)
  const sidebarPosts = pool.slice(0, 4)

  if (!gridPosts.length) return null

  return (
    <section className="bg-[var(--slot4-page-bg)]">
      <div className={`grid gap-6 py-8 lg:grid-cols-[1fr_320px] ${container}`}>
        {/* Main content grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {gridPosts.map((post) => (
            <ArticleCard
              key={post.slug || post.id}
              post={post}
              href={postHref(primaryTask, post, primaryRoute)}
              showExcerpt
            />
          ))}
        </div>

        {/* Sidebar */}
        <aside className="space-y-5">
          {/* Search box */}
          <div className="rounded-md border border-[var(--editable-border)] bg-white p-4">
            <form action="/search" className="flex">
              <input
                name="q"
                type="search"
                placeholder="Search ..."
                className="min-w-0 flex-1 rounded-l border border-r-0 border-gray-300 px-3 py-2 text-sm outline-none"
              />
              <button type="submit" className="rounded-r bg-[var(--slot4-accent)] px-4 py-2 text-sm font-bold text-white transition hover:brightness-110">Search</button>
            </form>
          </div>

          {/* Sidebar featured posts */}
          {sidebarPosts.map((post) => (
            <SidebarCard
              key={post.slug || post.id}
              post={post}
              href={postHref(primaryTask, post, primaryRoute)}
            />
          ))}
        </aside>
      </div>
    </section>
  )
}

/* ========================= Time Collections (Latest, Trending, Archive) ========================= */
function CompactCard({ post, href }: { post: SitePost; href: string }) {
  return (
    <Link
      href={href}
      className="group block overflow-hidden rounded-md border border-[var(--editable-border)] bg-white transition hover:shadow-md"
    >
      <div className="card-img-zoom relative aspect-[16/10] overflow-hidden bg-gray-200">
        <img src={getEditablePostImage(post)} alt={post.title} className="h-full w-full object-cover" loading="lazy" />
        {categoryOf(post) ? (
          <span className="absolute left-2 top-2 rounded bg-[var(--slot4-accent)] px-2 py-0.5 text-[10px] font-bold text-white">{categoryOf(post)}</span>
        ) : null}
      </div>
      <div className="p-4">
        <h3 className="line-clamp-2 text-sm font-bold leading-snug text-gray-900 group-hover:text-[var(--slot4-accent)]">
          {post.title}
        </h3>
        <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
          <span>{authorOf(post)}</span>
          {dateOf(post) ? <><span>&middot;</span><span>{dateOf(post)}</span></> : null}
        </div>
      </div>
    </Link>
  )
}

const sectionCopy: Record<string, { title: string; icon: typeof Clock }> = {
  spotlight: { title: 'Latest Articles', icon: Clock },
  browse: { title: 'Trending Now', icon: TrendingUp },
  index: { title: 'From the Archive', icon: Eye },
}

export function EditableTimeCollections({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const sections =
    timeSections.length > 0
      ? timeSections
      : ([
          { key: 'spotlight', posts: posts.slice(0, 8), href: primaryRoute },
          { key: 'browse', posts: posts.slice(8, 16), href: primaryRoute },
          { key: 'index', posts: posts.slice(16, 24), href: primaryRoute },
        ] as Pick<HomeTimeSection, 'key' | 'posts' | 'href'>[])

  const visible = sections.filter((s) => s.posts.length)
  if (!visible.length) return null

  return (
    <>
      {visible.map((section) => {
        const copy = sectionCopy[section.key] || { title: 'More Stories', icon: FileText }
        const Icon = copy.icon
        return (
          <section key={section.key} className="bg-[var(--slot4-page-bg)]">
            <div className={`py-8 ${container}`}>
              <div className="mb-5 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-xl font-bold text-gray-900">
                  <Icon className="h-5 w-5 text-[var(--slot4-accent)]" />
                  {copy.title}
                  <span className="ml-1 inline-block h-[3px] w-8 translate-y-[-2px] bg-[var(--slot4-accent)]" />
                </h2>
                <Link href={section.href || primaryRoute} className="flex items-center gap-1 text-sm font-bold text-[var(--slot4-accent)] hover:underline">
                  View All <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
                {section.posts.slice(0, 10).map((post) => (
                  <CompactCard key={post.id || post.slug} post={post} href={postHref(primaryTask, post, primaryRoute)} />
                ))}
              </div>
            </div>
          </section>
        )
      })}
    </>
  )
}

/* ========================= CTA Band ========================= */
export function EditableHomeCta() {
  return (
    <section className="bg-[var(--slot4-accent)]">
      <div className={`flex flex-col items-center gap-5 py-14 text-center sm:py-16 ${container}`}>
        <h2 className="editable-display max-w-2xl text-3xl font-bold text-white sm:text-4xl">
          Share Your Expertise with the Community
        </h2>
        <p className="max-w-xl text-base text-white/90">
          Contribute articles, submit listings, or share your knowledge with readers across {SITE_CONFIG.name}.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/create" className="rounded bg-white px-6 py-3 text-sm font-bold text-[var(--slot4-accent)] transition hover:bg-gray-100">
            Start Writing
          </Link>
          <Link href="/contact" className="rounded border-2 border-white px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10">
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  )
}
