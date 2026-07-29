import Link from 'next/link'
import { ArrowRight, Clock3 } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { TaskKey } from '@/lib/site-config'
import { editableDesignContract as dc, editablePalette as pal } from '@/editable/layouts/design-contract'

export function dedupeUrls(urls: Array<string | null | undefined>): string[] {
  return Array.from(
    new Set(
      urls
        .map((url) => (typeof url === 'string' ? url.trim() : ''))
        .filter((url) => url.length > 0),
    ),
  )
}

export function getEditablePostImage(post?: SitePost | null) {
  const media = Array.isArray(post?.media) ? post?.media : []
  const mediaUrl = media.find((item) => typeof item?.url === 'string' && item.url)?.url
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  const images = Array.isArray(content.images) ? content.images : []
  const contentImage = images.find((url): url is string => typeof url === 'string' && Boolean(url))
  const logo = typeof content.logo === 'string' ? content.logo : ''
  return mediaUrl || contentImage || logo || '/placeholder.svg?height=900&width=1400'
}

export function toPlainText(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value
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
}

export function getEditableExcerpt(post?: SitePost | null, limit = 150) {
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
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

export function getEditableCategory(post?: SitePost | null) {
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  return (typeof content.category === 'string' && content.category) || post?.tags?.[0] || 'Featured'
}

export function postHref(task: TaskKey, post: SitePost, route = `/${task}`) {
  return `${route}/${post.slug}`
}

export function EditorialFeatureCard({ post, href, label = 'Featured' }: { post: SitePost; href: string; label?: string }) {
  return (
    <Link href={href} className="group block overflow-hidden rounded-md bg-[var(--slot4-dark-bg)]">
      <div className="relative min-h-[420px] p-5 sm:p-7 lg:min-h-[500px]">
        <img src={getEditablePostImage(post)} alt={post.title} className="absolute inset-0 h-full w-full object-cover opacity-50 transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="relative z-10 flex h-full min-h-[380px] flex-col justify-end lg:min-h-[460px]">
          <span className="rounded bg-[var(--slot4-accent)] px-3 py-1 text-xs font-bold text-white w-fit">{label}</span>
          <h3 className="mt-4 max-w-2xl text-3xl font-bold leading-tight text-white sm:text-4xl">{post.title}</h3>
          <p className="mt-3 max-w-xl text-sm leading-7 text-white/75">{getEditableExcerpt(post, 180)}</p>
          <span className="mt-5 inline-flex w-fit items-center gap-2 rounded bg-white px-4 py-2.5 text-sm font-bold text-gray-900">
            Read More <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  )
}

export function RailPostCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className="group block w-[160px] shrink-0 snap-start overflow-hidden rounded-md border border-[var(--editable-border)] bg-white transition hover:shadow-md">
      <div className="relative aspect-[3/2] overflow-hidden bg-gray-200">
        <img src={getEditablePostImage(post)} alt={post.title} className="h-full w-full object-cover transition duration-400 group-hover:scale-105" />
        <span className="absolute left-2 top-2 rounded bg-[var(--slot4-accent)] px-2 py-0.5 text-[10px] font-bold text-white">#{index + 1}</span>
      </div>
      <div className="p-3">
        <p className="text-[10px] font-bold uppercase text-[var(--slot4-accent)]">{getEditableCategory(post)}</p>
        <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-gray-900">{post.title}</h3>
      </div>
    </Link>
  )
}

export function CompactIndexCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className="group flex items-start gap-3 rounded-md border border-[var(--editable-border)] bg-white p-4 transition hover:shadow-md">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-accent)] text-xs font-bold text-white">{index + 1}</span>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase text-[var(--slot4-accent)]">{getEditableCategory(post)}</p>
        <h3 className="mt-1 line-clamp-2 text-base font-bold leading-snug text-gray-900 group-hover:text-[var(--slot4-accent)]">{post.title}</h3>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-gray-600">{getEditableExcerpt(post, 100)}</p>
      </div>
    </Link>
  )
}

export function ArticleListCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className="group grid gap-4 overflow-hidden rounded-md border border-[var(--editable-border)] bg-white p-4 transition hover:shadow-md sm:grid-cols-[200px_minmax(0,1fr)]">
      <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-gray-200 sm:aspect-auto sm:min-h-[160px]">
        <img src={getEditablePostImage(post)} alt={post.title} className="absolute inset-0 h-full w-full object-cover transition duration-400 group-hover:scale-105" />
      </div>
      <div className="min-w-0 py-1">
        <p className="text-[10px] font-bold uppercase text-[var(--slot4-accent)]">{getEditableCategory(post)}</p>
        <h2 className="mt-2 line-clamp-2 text-xl font-bold leading-snug text-gray-900 group-hover:text-[var(--slot4-accent)]">{post.title}</h2>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-gray-600">{getEditableExcerpt(post, 160)}</p>
        <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--slot4-accent)]">Read More <ArrowRight className="h-4 w-4" /></span>
      </div>
    </Link>
  )
}
