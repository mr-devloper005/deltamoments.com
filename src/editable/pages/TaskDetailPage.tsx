import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, Bookmark, Building2, Camera, CheckCircle2, Download, ExternalLink, FileText, Globe2, Mail, MapPin, Phone, Star, Tag, UserRound } from 'lucide-react'
import { buildPostMetadata, buildTaskMetadata } from '@/lib/seo'
import { fetchArticleComments, fetchTaskPostBySlug, fetchTaskPosts } from '@/lib/task-data'
import { dedupeUrls } from '@/editable/cards/PostCards'
import { getTaskConfig, SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableArticleComments } from '@/editable/components/EditableArticleComments'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'

export const revalidate = 3

export async function generateEditableDetailMetadata(task: TaskKey, params: Promise<{ slug?: string; username?: string }>) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  return post ? await buildPostMetadata(task, post) : await buildTaskMetadata(task)
}

export async function EditableTaskDetailRoute({ task, params }: { task: TaskKey; params: Promise<{ slug?: string; username?: string }> }) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  if (!post) notFound()
  const related = (await fetchTaskPosts(task, 7)).filter((item) => item.slug !== post.slug).slice(0, 4)
  const comments = task === 'article' ? await fetchArticleComments(post.slug, 50) : []
  return <TaskDetailView task={task} post={post} related={related} comments={comments} />
}

const getContent = (post: SitePost) => post.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
const asText = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const images = Array.isArray(content.images) ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const singleImages = ['image', 'featuredImage', 'thumbnail', 'logo', 'avatar'].map((key) => asText(content[key])).filter((url) => url && isUrl(url))
  return dedupeUrls([...media, ...images, ...singleImages]).slice(0, 12)
}

const getBody = (post: SitePost) => {
  const content = getContent(post)
  return asText(content.body) || asText(content.description) || asText(content.details) || post.summary || 'Details will appear here once available.'
}

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

const safeUrl = (value: string) => /^https?:\/\//i.test(value) ? value : '#'

const linkifyMarkdown = (value: string) => value
  .replace(/\[([^\]]+)]\((https?:\/\/[^\s)]+)\)/gi, (_match, label, url) => `<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${label}</a>`)

const linkifyText = (value: string) => linkifyMarkdown(value)
  .replace(/(^|[\s(>])((https?:\/\/)[^\s<)]+)/gi, (_match, prefix, url) => `${prefix}<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${url}</a>`)

const hardenLinks = (html: string) => html.replace(/<a\s+([^>]*href=["'][^"']+["'][^>]*)>/gi, (_match, attrs) => {
  let next = String(attrs).replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  if (!/\starget=/i.test(next)) next += ' target="_blank"'
  if (!/\srel=/i.test(next)) next += ' rel="nofollow noopener noreferrer"'
  return `<a ${next}>`
})

const sanitizeHtml = (html: string) => hardenLinks(html
  .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
  .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
  .replace(/<(iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, '')
  .replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  .replace(/(href|src)=(['"])javascript:[\s\S]*?\2/gi, '$1="#"'))

const formatPlainText = (raw: string) => {
  const value = raw.trim()
  if (!value) return ''
  if (/<[a-z][\s\S]*>/i.test(value)) return sanitizeHtml(linkifyMarkdown(value))
  return value
    .split(/\n{2,}/)
    .map((part) => `<p>${linkifyText(escapeHtml(part).replace(/\n/g, '<br />'))}</p>`)
    .join('')
}

const summaryText = (post: SitePost) => post.summary || asText(getContent(post).description) || asText(getContent(post).excerpt) || ''
const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const comparable = (value: string) => stripHtml(value).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const leadText = (post: SitePost) => {
  const summary = summaryText(post)
  if (!summary) return ''
  const lead = stripHtml(summary)
  if (!lead) return ''
  const leadKey = comparable(lead)
  return leadKey && comparable(getBody(post)).includes(leadKey) ? '' : lead
}
const categoryOf = (post: SitePost, fallback: string) => asText(getContent(post).category) || post.tags?.[0] || fallback
const mapSrcFor = (post: SitePost) => {
  const address = getField(post, ['address', 'location', 'city'])
  const lat = getField(post, ['lat', 'latitude'])
  const lng = getField(post, ['lng', 'lon', 'longitude'])
  if (lat && lng) return `https://maps.google.com/maps?q=${encodeURIComponent(`${lat},${lng}`)}&z=14&output=embed`
  if (address) return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=13&output=embed`
  return ''
}

function authorOf(post: SitePost) {
  return post.authorName || SITE_CONFIG.name
}

function dateOf(post: SitePost) {
  if (!post.publishedAt) return ''
  try {
    return new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(post.publishedAt))
  } catch { return '' }
}

export function TaskDetailView({ task, post, related, comments = [] }: { task: TaskKey; post: SitePost; related: SitePost[]; comments?: Array<{ id: string; name: string; comment: string; createdAt: string }> }) {
  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="min-h-screen bg-[var(--slot4-page-bg)]">
        {task === 'listing' ? <ListingDetail post={post} related={related} /> : null}
        {task === 'classified' ? <ClassifiedDetail post={post} related={related} /> : null}
        {task === 'image' ? <ImageDetail post={post} related={related} /> : null}
        {task === 'sbm' ? <BookmarkDetail post={post} related={related} /> : null}
        {task === 'pdf' ? <PdfDetail post={post} related={related} /> : null}
        {task === 'profile' ? <ProfileDetail post={post} related={related} /> : null}
        {task === 'article' ? <ArticleDetail post={post} related={related} comments={comments} /> : null}
      </main>
    </EditableSiteShell>
  )
}

const hashStr = (value: string) => {
  let h = 0
  for (let i = 0; i < value.length; i += 1) h = (h * 31 + value.charCodeAt(i)) >>> 0
  return h
}
const ratingOf = (post: SitePost) => {
  const real = Number(getContent(post).rating)
  if (real >= 1 && real <= 5) return Math.round(real * 10) / 10
  return Math.round((3.7 + (hashStr(post.slug || post.id || post.title || 'x') % 13) / 10) * 10) / 10
}
const reviewsOf = (post: SitePost) => {
  const real = Number(getContent(post).reviewCount ?? getContent(post).reviews)
  if (real > 0) return Math.floor(real)
  return 6 + (hashStr((post.slug || post.title || 'x') + 'r') % 480)
}

function DetailMeta({ post, category, center = false }: { post: SitePost; category?: string; center?: boolean }) {
  const rating = ratingOf(post)
  const filled = Math.round(rating)
  return (
    <div className={`mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 ${center ? 'justify-center' : ''}`}>
      <span className="inline-flex items-center gap-[3px]">
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} className={`h-4 w-4 ${i < filled ? 'fill-[var(--slot4-accent)] text-[var(--slot4-accent)]' : 'fill-gray-300 text-gray-300'}`} />
        ))}
      </span>
      <span className="text-sm font-bold">{rating.toFixed(1)}</span>
      <span className="text-sm text-gray-500">{reviewsOf(post)} reviews</span>
      {category ? (
        <>
          <span className="h-1 w-1 rounded-full bg-gray-400" />
          <span className="rounded bg-[var(--slot4-accent)] px-2 py-0.5 text-[10px] font-bold text-white">{category}</span>
        </>
      ) : null}
    </div>
  )
}

function BackLink({ task }: { task: TaskKey }) {
  const taskConfig = getTaskConfig(task)
  return (
    <Link href={taskConfig?.route || '/'} className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-500 transition hover:text-[var(--slot4-accent)]">
      <ArrowLeft className="h-4 w-4" /> Back to {taskConfig?.label || 'posts'}
    </Link>
  )
}

/* ========== Article detail ========== */
function ArticleDetail({ post, related, comments }: { post: SitePost; related: SitePost[]; comments: Array<{ id: string; name: string; comment: string; createdAt: string }> }) {
  const images = getImages(post)
  const cat = categoryOf(post, 'Article')
  return (
    <>
      {/* Dark hero banner */}
      <div className="bg-[var(--slot4-dark-bg)] text-white">
        <div className="mx-auto max-w-[var(--editable-container)] px-4 py-8 sm:px-6 lg:px-8">
          <BackLink task="article" />
          <div className="mt-6 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[var(--slot4-accent)]">
            <span>{cat}</span>
            <span className="text-white/40">&bull;</span>
            <span className="text-white/60">Article</span>
          </div>
          <h1 className="editable-display mt-4 max-w-4xl text-3xl font-bold leading-[1.08] sm:text-4xl lg:text-[2.8rem]">{post.title}</h1>
          <div className="mt-2 h-[3px] w-12 bg-[var(--slot4-accent)]" />
          <div className="mt-4 flex items-center gap-3 text-sm text-white/60">
            <span className="font-bold text-white/80">{authorOf(post)}</span>
            {dateOf(post) ? <><span>&middot;</span><span>{dateOf(post)}</span></> : null}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-[var(--editable-container)] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <article className="min-w-0 rounded-md border border-[var(--editable-border)] bg-white p-6 sm:p-8">
            {images[0] ? <img src={images[0]} alt="" className="mb-6 aspect-[16/9] w-full rounded-md object-cover" /> : null}
            <BodyContent post={post} />
            <EditableArticleComments slug={post.slug} comments={comments} />
          </article>
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <RelatedPanel task="article" post={post} related={related} />
          </aside>
        </div>
      </div>
    </>
  )
}

/* ========== Listing detail ========== */
function ListingDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const logo = images[0]
  const address = getField(post, ['address', 'location', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const website = getField(post, ['website', 'url'])
  const mapSrc = mapSrcFor(post)
  return (
    <>
      <div className="bg-[var(--slot4-dark-bg)] text-white">
        <div className="mx-auto max-w-[var(--editable-container)] px-4 py-8 sm:px-6 lg:px-8">
          <BackLink task="listing" />
          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md border border-white/20 bg-white/10">
              {logo ? <img src={logo} alt="" className="h-full w-full object-cover" /> : <Building2 className="h-10 w-10 text-white/60" />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[var(--slot4-accent)]">
                <span>Directory</span>
                <span className="text-white/40">&bull;</span>
                <span className="text-white/60">Business Listing</span>
              </div>
              <h1 className="editable-display mt-3 text-3xl font-bold leading-tight sm:text-4xl">{post.title}</h1>
              <div className="mt-2 h-[3px] w-12 bg-[var(--slot4-accent)]" />
              <DetailMeta post={post} category={getField(post, ['category'])} />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[var(--editable-container)] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 py-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <article className="min-w-0">
            {leadText(post) ? <p className="mb-6 rounded-md border border-[var(--editable-border)] bg-white p-5 text-base leading-7 text-gray-600">{leadText(post)}</p> : null}
            <InfoGrid items={[['Location', address, MapPin], ['Phone', phone, Phone], ['Email', email, Mail], ['Website', website, Globe2]]} />
            <div className="mt-6 rounded-md border border-[var(--editable-border)] bg-white p-6 sm:p-8">
              <BodyContent post={post} />
            </div>
            <ImageStrip images={images.slice(1)} label="Showcase" />
          </article>
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            {mapSrc ? <MapBox src={mapSrc} label={address || post.title} /> : null}
            <ContactAction website={website} phone={phone} email={email} />
            <RelatedPanel task="listing" post={post} related={related} />
          </aside>
        </div>
      </div>
    </>
  )
}

/* ========== Classified detail ========== */
function ClassifiedDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'availability', 'type'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const website = getField(post, ['website', 'url'])
  return (
    <>
      <div className="bg-[var(--slot4-dark-bg)] text-white">
        <div className="mx-auto max-w-[var(--editable-container)] px-4 py-8 sm:px-6 lg:px-8">
          <BackLink task="classified" />
          <div className="mt-6 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[var(--slot4-accent)]">
            <span>Notice Board</span>
            <span className="text-white/40">&bull;</span>
            <span className="text-white/60">Classified</span>
          </div>
          <h1 className="editable-display mt-4 text-3xl font-bold leading-tight sm:text-4xl">{post.title}</h1>
          <div className="mt-2 h-[3px] w-12 bg-[var(--slot4-accent)]" />
          <p className="editable-display mt-4 text-3xl font-bold text-[var(--slot4-accent)]">{price || 'Open offer'}</p>
        </div>
      </div>

      <div className="mx-auto max-w-[var(--editable-container)] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 py-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <article className="min-w-0">
            <ImageStrip images={images} label="Offer images" large />
            <div className="mt-6 rounded-md border border-[var(--editable-border)] bg-white p-6 sm:p-8">
              <BodyContent post={post} />
            </div>
          </article>
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-md border border-[var(--editable-border)] bg-white p-5">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-gray-400">Details</p>
              <div className="mt-3 space-y-2">
                {condition ? <BadgeLine label="Condition" value={condition} /> : null}
                {location ? <BadgeLine label="Location" value={location} /> : null}
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {phone ? <a href={`tel:${phone}`} className="inline-flex items-center gap-2 rounded bg-[var(--slot4-accent)] px-4 py-2 text-sm font-bold text-white transition hover:brightness-110"><Phone className="h-4 w-4" /> Call</a> : null}
                {email ? <a href={`mailto:${email}`} className="inline-flex items-center gap-2 rounded border border-[var(--editable-border)] px-4 py-2 text-sm font-bold transition hover:border-[var(--slot4-accent)]"><Mail className="h-4 w-4" /> Email</a> : null}
              </div>
            </div>
            <ContactAction website={website} phone={phone} email={email} />
            <RelatedPanel task="classified" post={post} related={related} />
          </aside>
        </div>
      </div>
    </>
  )
}

/* ========== Image detail ========== */
function ImageDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const gallery = images.length ? images : ['/placeholder.svg?height=900&width=1200']
  return (
    <>
      <div className="bg-[var(--slot4-dark-bg)] text-white">
        <div className="mx-auto max-w-[var(--editable-container)] px-4 py-8 sm:px-6 lg:px-8">
          <BackLink task="image" />
          <div className="mt-6 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[var(--slot4-accent)]">
            <Camera className="h-3.5 w-3.5" />
            <span>Gallery</span>
            <span className="text-white/40">&bull;</span>
            <span className="text-white/60">Image Story</span>
          </div>
          <h1 className="editable-display mt-4 text-3xl font-bold leading-tight sm:text-4xl">{post.title}</h1>
          <div className="mt-2 h-[3px] w-12 bg-[var(--slot4-accent)]" />
          {leadText(post) ? <p className="mt-4 max-w-2xl text-sm leading-7 text-white/70">{leadText(post)}</p> : null}
        </div>
      </div>

      <div className="mx-auto max-w-[var(--editable-container)] px-4 py-8 sm:px-6 lg:px-8">
        <div className="columns-1 gap-4 [column-fill:_balance] sm:columns-2 lg:columns-3">
          {gallery.map((image, index) => (
            <figure key={`${image}-${index}`} className="mb-4 break-inside-avoid overflow-hidden rounded-md border border-[var(--editable-border)]">
              <img src={image} alt="" className="w-full object-cover" />
            </figure>
          ))}
        </div>
        <div className="mt-6 rounded-md border border-[var(--editable-border)] bg-white p-6 sm:p-8">
          <BodyContent post={post} compact />
        </div>
      </div>
      <RelatedStrip task="image" related={related} />
    </>
  )
}

/* ========== Bookmark detail ========== */
function BookmarkDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const website = getField(post, ['website', 'url', 'link'])
  return (
    <>
      <div className="bg-[var(--slot4-dark-bg)] text-white">
        <div className="mx-auto max-w-[var(--editable-container)] px-4 py-8 sm:px-6 lg:px-8">
          <BackLink task="sbm" />
          <div className="mt-6 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[var(--slot4-accent)]">
            <Bookmark className="h-3.5 w-3.5" />
            <span>Bookmarks</span>
            <span className="text-white/40">&bull;</span>
            <span className="text-white/60">Saved Resource</span>
          </div>
          <h1 className="editable-display mt-4 max-w-3xl text-3xl font-bold leading-tight sm:text-4xl">{post.title}</h1>
          <div className="mt-2 h-[3px] w-12 bg-[var(--slot4-accent)]" />
          {website ? (
            <Link href={website} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 rounded bg-[var(--slot4-accent)] px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110">
              Open resource <ExternalLink className="h-4 w-4" />
            </Link>
          ) : null}
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-md border border-[var(--editable-border)] bg-white p-6 sm:p-8">
          {leadText(post) ? <p className="mb-6 text-lg leading-8 text-gray-600">{leadText(post)}</p> : null}
          <BodyContent post={post} />
        </div>
      </div>
      <RelatedStrip task="sbm" related={related} />
    </>
  )
}

/* ========== PDF detail ========== */
function PdfDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const fileUrl = getField(post, ['fileUrl', 'pdfUrl', 'documentUrl', 'url'])
  return (
    <>
      <div className="bg-[var(--slot4-dark-bg)] text-white">
        <div className="mx-auto max-w-[var(--editable-container)] px-4 py-8 sm:px-6 lg:px-8">
          <BackLink task="pdf" />
          <div className="mt-6 flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-md bg-[var(--slot4-accent)] text-white"><FileText className="h-7 w-7" /></div>
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[var(--slot4-accent)]">
                <span>Documents</span>
                <span className="text-white/40">&bull;</span>
                <span className="text-white/60">{categoryOf(post, 'Document')}</span>
              </div>
              <h1 className="editable-display mt-2 text-2xl font-bold leading-tight sm:text-3xl">{post.title}</h1>
            </div>
          </div>
          <div className="mt-2 h-[3px] w-12 bg-[var(--slot4-accent)]" />
        </div>
      </div>

      <div className="mx-auto max-w-[var(--editable-container)] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 py-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <article className="min-w-0">
            <div className="rounded-md border border-[var(--editable-border)] bg-white p-6 sm:p-8">
              <BodyContent post={post} />
            </div>
            {fileUrl ? (
              <div className="mt-6 overflow-hidden rounded-md border border-[var(--editable-border)] bg-white">
                <div className="flex items-center justify-between gap-3 border-b border-[var(--editable-border)] p-4">
                  <span className="text-sm font-bold">Document preview</span>
                  <Link href={fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded bg-[var(--slot4-accent)] px-4 py-2 text-xs font-bold text-white transition hover:brightness-110">Download <Download className="h-4 w-4" /></Link>
                </div>
                <iframe src={`${fileUrl}#toolbar=0&navpanes=0&scrollbar=0`} title={post.title} className="h-[78vh] min-h-[520px] w-full bg-gray-100" />
                <div className="border-t border-[var(--editable-border)] p-4 text-sm text-gray-500">
                  Can&apos;t see the document?{' '}
                  <Link href={fileUrl} target="_blank" rel="noreferrer" className="font-bold text-[var(--slot4-accent)] underline">Open it in a new tab</Link>.
                </div>
              </div>
            ) : null}
          </article>
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            {fileUrl ? (
              <div className="rounded-md border border-[var(--editable-border)] bg-white p-5">
                <p className="text-sm font-bold">Get this document</p>
                <p className="mt-2 text-sm leading-6 text-gray-500">Open or download the full file in a new tab.</p>
                <Link href={fileUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded bg-[var(--slot4-accent)] px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110">Download <Download className="h-4 w-4" /></Link>
              </div>
            ) : null}
            <RelatedPanel task="pdf" post={post} related={related} />
          </aside>
        </div>
      </div>
    </>
  )
}

/* ========== Profile detail ========== */
function ProfileDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const role = getField(post, ['role', 'designation', 'company', 'location'])
  const website = getField(post, ['website', 'url'])
  const email = getField(post, ['email'])
  return (
    <>
      <div className="bg-[var(--slot4-dark-bg)] text-white">
        <div className="mx-auto max-w-[var(--editable-container)] px-4 py-8 sm:px-6 lg:px-8">
          <BackLink task="profile" />
          <div className="mt-6 flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white/20 bg-white/10">
              {images[0] ? <img src={images[0]} alt="" className="h-full w-full object-cover" /> : <UserRound className="h-12 w-12 text-white/60" />}
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[var(--slot4-accent)] sm:justify-start">
                <span>Profiles</span>
                <span className="text-white/40">&bull;</span>
                <span className="text-white/60">Profile</span>
              </div>
              <h1 className="editable-display mt-3 text-3xl font-bold sm:text-4xl">{post.title}</h1>
              <div className="mx-auto mt-2 h-[3px] w-12 bg-[var(--slot4-accent)] sm:mx-0" />
              {role ? <p className="mt-3 text-sm font-bold text-[var(--slot4-accent)]">{role}</p> : null}
              <DetailMeta post={post} />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[var(--editable-container)] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 py-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <article className="min-w-0">
            <div className="rounded-md border border-[var(--editable-border)] bg-white p-6 sm:p-8">
              <BodyContent post={post} />
            </div>
            <ImageStrip images={images.slice(1)} label="Gallery" />
          </article>
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <ContactAction website={website} email={email} />
            <RelatedPanel task="profile" post={post} related={related} />
          </aside>
        </div>
      </div>
    </>
  )
}

/* ========== Shared building blocks ========== */

function BodyContent({ post, compact = false }: { post: SitePost; compact?: boolean }) {
  return (
    <div
      className={`article-content max-w-none text-gray-800 ${compact ? 'text-[15px] leading-7' : 'text-base leading-8'}`}
      dangerouslySetInnerHTML={{ __html: formatPlainText(getBody(post)) }}
    />
  )
}

function InfoGrid({ items }: { items: Array<[string, string, typeof MapPin]> }) {
  const visible = items.filter(([, value]) => value)
  if (!visible.length) return null
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {visible.map(([label, value, Icon]) => (
        <div key={label} className="rounded-md border border-[var(--editable-border)] bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-gray-400"><Icon className="h-4 w-4 text-[var(--slot4-accent)]" /> {label}</div>
          <p className="mt-2 break-words text-sm font-bold leading-6">{value}</p>
        </div>
      ))}
    </div>
  )
}

function ImageStrip({ images, label, large = false }: { images: string[]; label: string; large?: boolean }) {
  if (!images.length) return null
  return (
    <section className="mt-6">
      <p className="text-xs font-bold uppercase tracking-[0.15em] text-gray-400">{label}</p>
      <div className="mt-1 h-[3px] w-8 bg-[var(--slot4-accent)]" />
      <div className={`mt-4 grid gap-3 ${large ? 'sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
        {images.slice(0, large ? 4 : 8).map((image, index) => <img key={`${image}-${index}`} src={image} alt="" className="aspect-[4/3] rounded-md border border-[var(--editable-border)] object-cover" />)}
      </div>
    </section>
  )
}

function MapBox({ src, label }: { src: string; label: string }) {
  return (
    <div className="overflow-hidden rounded-md border border-[var(--editable-border)] bg-white">
      <div className="flex items-center gap-2 p-4 text-sm font-bold"><MapPin className="h-4 w-4 text-[var(--slot4-accent)]" /> {label || 'Map location'}</div>
      <iframe src={src} title="Map" loading="lazy" className="h-56 w-full border-0" />
    </div>
  )
}

function ContactAction({ website, phone, email, bare = false }: { website?: string; phone?: string; email?: string; bare?: boolean }) {
  if (!website && !phone && !email) return null
  const buttons = (
    <div className={`flex flex-wrap gap-2 ${bare ? 'justify-center' : ''}`}>
      {website ? <Link href={website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded bg-[var(--slot4-accent)] px-4 py-2 text-sm font-bold text-white transition hover:brightness-110">Website <ExternalLink className="h-4 w-4" /></Link> : null}
      {phone ? <a href={`tel:${phone}`} className="inline-flex items-center gap-2 rounded border border-[var(--editable-border)] px-4 py-2 text-sm font-bold transition hover:border-[var(--slot4-accent)]"><Phone className="h-4 w-4" /> Call</a> : null}
      {email ? <a href={`mailto:${email}`} className="inline-flex items-center gap-2 rounded border border-[var(--editable-border)] px-4 py-2 text-sm font-bold transition hover:border-[var(--slot4-accent)]"><Mail className="h-4 w-4" /> Email</a> : null}
    </div>
  )
  if (bare) return <div className="mt-5">{buttons}</div>
  return (
    <div className="rounded-md border border-[var(--editable-border)] bg-white p-5">
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-gray-400">Quick actions</p>
      <div className="mt-1 h-[3px] w-8 bg-[var(--slot4-accent)]" />
      <div className="mt-4">{buttons}</div>
    </div>
  )
}

function BadgeLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-md border border-[var(--editable-border)] bg-gray-50 px-4 py-2.5 text-sm">
      <span className="text-xs font-bold uppercase tracking-[0.1em] text-gray-400">{label}</span>
      <span className="font-bold">{value}</span>
    </div>
  )
}

function RelatedPanel({ task, post, related }: { task: TaskKey; post: SitePost; related: SitePost[] }) {
  const taskConfig = getTaskConfig(task)
  return (
    <div className="space-y-5">
      <div className="rounded-md border border-[var(--editable-border)] bg-white p-5">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-gray-400">About this post</p>
        <div className="mt-1 h-[3px] w-8 bg-[var(--slot4-accent)]" />
        <div className="mt-4 grid gap-2.5 text-sm text-gray-500">
          <p className="inline-flex items-center gap-2"><Tag className="h-4 w-4 text-[var(--slot4-accent)]" /> {taskConfig?.label || task}</p>
          <p className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[var(--slot4-accent)]" /> {SITE_CONFIG.name}</p>
        </div>
      </div>
      {related.length ? (
        <div className="rounded-md border border-[var(--editable-border)] bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold">More like this</h2>
            <Link href={taskConfig?.route || '/'} className="text-xs font-bold text-[var(--slot4-accent)]">View all</Link>
          </div>
          <div className="mt-1 h-[3px] w-8 bg-[var(--slot4-accent)]" />
          <div className="mt-4 grid gap-3">
            {related.map((item) => <RelatedCard key={item.id || item.slug} task={task} post={item} />)}
          </div>
        </div>
      ) : null}
    </div>
  )
}

function RelatedStrip({ task, related }: { task: TaskKey; related: SitePost[] }) {
  if (!related.length) return null
  const taskConfig = getTaskConfig(task)
  return (
    <section className="border-t border-[var(--editable-border)] bg-white">
      <div className="mx-auto max-w-[var(--editable-container)] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">More {(taskConfig?.label || 'posts').toLowerCase()}</h2>
            <div className="mt-1 h-[3px] w-8 bg-[var(--slot4-accent)]" />
          </div>
          <Link href={taskConfig?.route || '/'} className="flex items-center gap-1.5 text-sm font-bold text-[var(--slot4-accent)]">View all <ArrowUpRight className="h-4 w-4" /></Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((item) => <RelatedCard key={item.id || item.slug} task={task} post={item} grid />)}
        </div>
      </div>
    </section>
  )
}

function RelatedCard({ task, post, grid = false }: { task: TaskKey; post: SitePost; grid?: boolean }) {
  const image = getImages(post)[0]
  const href = `${getTaskConfig(task)?.route || `/${task}`}/${post.slug}`
  if (grid) {
    return (
      <Link href={href} className="group block overflow-hidden rounded-md border border-[var(--editable-border)] bg-white transition duration-300 hover:-translate-y-0.5 hover:shadow-md">
        <div className="card-img-zoom aspect-[16/10] overflow-hidden bg-gray-200">
          {image ? <img src={image} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center"><FileText className="h-7 w-7 text-gray-400" /></div>}
        </div>
        <div className="p-4">
          <h3 className="line-clamp-2 text-sm font-bold leading-snug">{post.title}</h3>
          <p className="mt-2 line-clamp-2 text-xs leading-5 text-gray-500">{stripHtml(summaryText(post))}</p>
        </div>
      </Link>
    )
  }
  return (
    <Link href={href} className="group flex gap-3 rounded-md border border-[var(--editable-border)] p-3 transition hover:border-[var(--slot4-accent)]">
      {image && task !== 'sbm' ? <img src={image} alt="" className="h-14 w-14 shrink-0 rounded-md object-cover" /> : <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-gray-100"><FileText className="h-5 w-5 text-gray-400" /></div>}
      <div className="min-w-0">
        <h3 className="line-clamp-2 text-sm font-bold leading-snug">{post.title}</h3>
        <p className="mt-1 line-clamp-2 text-xs leading-5 text-gray-500">{stripHtml(summaryText(post))}</p>
      </div>
    </Link>
  )
}
