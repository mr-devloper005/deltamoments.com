import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/seo'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableLocalLoginForm } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: '/login', title: 'Login', description: pagesContent.auth.login.metadataDescription })
}

export default function LoginPage() {
  return (
    <EditableSiteShell>
      <main className="bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <section className="mx-auto grid min-h-[calc(100vh-14rem)] max-w-[var(--editable-container)] items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:px-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--slot4-accent)]">{pagesContent.auth.login.badge}</span>
            <h1 className="editable-display mt-3 max-w-xl text-3xl font-bold leading-tight sm:text-4xl">{pagesContent.auth.login.title}</h1>
            <div className="mt-1 h-[3px] w-12 bg-[var(--slot4-accent)]" />
            <p className="mt-4 max-w-lg text-base leading-7 text-[var(--slot4-muted-text)]">{pagesContent.auth.login.description}</p>
          </div>
          <div className="rounded-md border border-[var(--editable-border)] bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold">{pagesContent.auth.login.formTitle}</h2>
            <div className="mt-1 h-[3px] w-8 bg-[var(--slot4-accent)]" />
            <EditableLocalLoginForm />
            <p className="mt-5 text-sm text-[var(--slot4-muted-text)]">New here? <Link href="/signup" className="font-bold text-[var(--slot4-accent)] hover:underline">{pagesContent.auth.login.createCta}</Link></p>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
