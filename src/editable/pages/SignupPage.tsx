import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/seo'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableLocalSignupForm } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: '/signup', title: 'Sign up', description: pagesContent.auth.signup.metadataDescription })
}

export default function SignupPage() {
  return (
    <EditableSiteShell>
      <main className="bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <section className="mx-auto grid min-h-[calc(100vh-14rem)] max-w-[var(--editable-container)] items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[0.9fr_1fr] lg:px-8">
          <div className="rounded-md border border-[var(--editable-border)] bg-white p-6 shadow-sm sm:p-8">
            <h1 className="text-xl font-bold">{pagesContent.auth.signup.formTitle}</h1>
            <div className="mt-1 h-[3px] w-8 bg-[var(--slot4-accent)]" />
            <EditableLocalSignupForm />
            <p className="mt-5 text-sm text-[var(--slot4-muted-text)]">Already have an account? <Link href="/login" className="font-bold text-[var(--slot4-accent)] hover:underline">{pagesContent.auth.signup.loginCta}</Link></p>
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--slot4-accent)]">{pagesContent.auth.signup.badge}</span>
            <h2 className="editable-display mt-3 max-w-xl text-3xl font-bold leading-tight sm:text-4xl">{pagesContent.auth.signup.title}</h2>
            <div className="mt-1 h-[3px] w-12 bg-[var(--slot4-accent)]" />
            <p className="mt-4 max-w-lg text-base leading-7 text-[var(--slot4-muted-text)]">{pagesContent.auth.signup.description}</p>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
