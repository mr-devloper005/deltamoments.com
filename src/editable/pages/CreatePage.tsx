'use client'

import { FormEvent, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, CheckCircle2, Lock, PlusCircle, Send } from 'lucide-react'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'

type DraftPost = {
  id: string
  task: TaskKey
  title: string
  category: string
  summary: string
  url: string
  image: string
  body: string
  createdAt: string
}

const STORE_KEY = 'slot4:created-posts'

const fieldClass = 'w-full rounded border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[var(--slot4-accent)]'

const saveDraft = (draft: DraftPost) => {
  try {
    const existing = JSON.parse(window.localStorage.getItem(STORE_KEY) || '[]')
    const list = Array.isArray(existing) ? existing : []
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft, ...list].slice(0, 50)))
  } catch {
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft]))
  }
}

export default function CreatePage() {
  const { session } = useEditableLocalAuthSession()
  const activeTask = useMemo(() => SITE_CONFIG.tasks.find((t) => t.enabled), [])
  const task = (activeTask?.key || 'article') as TaskKey
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [summary, setSummary] = useState('')
  const [url, setUrl] = useState('')
  const [image, setImage] = useState('')
  const [body, setBody] = useState('')
  const [created, setCreated] = useState<DraftPost | null>(null)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const draft: DraftPost = {
      id: `draft-${Date.now()}`,
      task,
      title: title.trim(),
      category: category.trim() || 'uncategorized',
      summary: summary.trim(),
      url: url.trim(),
      image: image.trim(),
      body: body.trim(),
      createdAt: new Date().toISOString(),
    }
    saveDraft(draft)
    setCreated(draft)
    setTitle('')
    setCategory('')
    setSummary('')
    setUrl('')
    setImage('')
    setBody('')
  }

  if (!session) {
    return (
      <EditableSiteShell>
        <main className="min-h-screen bg-[var(--slot4-page-bg)]">
          {/* Dark banner */}
          <div className="bg-[var(--slot4-dark-bg)] text-white">
            <div className="mx-auto max-w-[var(--editable-container)] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[var(--slot4-accent)]">
                <Lock className="h-3.5 w-3.5" />
                <span>{pagesContent.create.locked.badge}</span>
              </div>
              <h1 className="editable-display mt-4 text-3xl font-bold sm:text-4xl">{pagesContent.create.locked.title}</h1>
              <div className="mt-2 h-[3px] w-12 bg-[var(--slot4-accent)]" />
              <p className="mt-4 max-w-xl text-sm leading-7 text-white/70">{pagesContent.create.locked.description}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/login" className="flex items-center gap-2 rounded bg-[var(--slot4-accent)] px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110">Login <ArrowRight className="h-4 w-4" /></Link>
                <Link href="/signup" className="flex items-center gap-2 rounded border border-white/20 px-5 py-2.5 text-sm font-bold text-white transition hover:border-white/40">Sign Up</Link>
              </div>
            </div>
          </div>
        </main>
      </EditableSiteShell>
    )
  }

  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-page-bg)]">
        {/* Dark banner */}
        <div className="bg-[var(--slot4-dark-bg)] text-white">
          <div className="mx-auto max-w-[var(--editable-container)] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[var(--slot4-accent)]">
              <PlusCircle className="h-3.5 w-3.5" />
              <span>{pagesContent.create.hero.badge}</span>
            </div>
            <h1 className="editable-display mt-4 text-3xl font-bold sm:text-4xl">{pagesContent.create.hero.title}</h1>
            <div className="mt-2 h-[3px] w-12 bg-[var(--slot4-accent)]" />
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/70">{pagesContent.create.hero.description}</p>
          </div>
        </div>

        {/* Content */}
        <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
            <form onSubmit={submit} className="rounded-md border border-[var(--editable-border)] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-gray-400">Create {activeTask?.label || 'post'}</p>
                  <h2 className="mt-1 text-lg font-bold">{pagesContent.create.formTitle}</h2>
                  <div className="mt-1 h-[3px] w-8 bg-[var(--slot4-accent)]" />
                </div>
                <span className="rounded bg-[var(--slot4-accent)] px-3 py-1 text-xs font-bold text-white">{session.name}</span>
              </div>

              <div className="mt-5 grid gap-3">
                <input className={fieldClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Post title" required />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input className={fieldClass} value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" />
                  <input className={fieldClass} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Website or source URL" />
                </div>
                <input className={fieldClass} value={image} onChange={(e) => setImage(e.target.value)} placeholder="Featured image URL" />
                <textarea className={`${fieldClass} min-h-20`} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Short summary" required />
                <textarea className={`${fieldClass} min-h-40`} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Main content, details, or description" required />
              </div>

              {created ? (
                <div className="mt-4 rounded border border-green-200 bg-green-50 p-3 text-green-800">
                  <p className="flex items-center gap-2 text-sm font-bold"><CheckCircle2 className="h-5 w-5" /> {pagesContent.create.successTitle}</p>
                  <p className="mt-1 text-sm">{created.title}</p>
                </div>
              ) : null}

              <button type="submit" className="mt-4 flex w-full items-center justify-center gap-2 rounded bg-[var(--slot4-accent)] py-2.5 text-sm font-bold text-white transition hover:brightness-110">
                <Send className="h-4 w-4" /> {pagesContent.create.submitLabel}
              </button>
            </form>
        </section>
      </main>
    </EditableSiteShell>
  )
}
