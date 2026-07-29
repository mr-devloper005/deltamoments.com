import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'

export default function AboutPage() {
  return (
    <EditableSiteShell>
      <main className="bg-[var(--slot4-page-bg)] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[var(--editable-container)]">
          <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <article className="rounded-md border border-[var(--editable-border)] bg-white p-6 lg:p-10">
              <span className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--slot4-accent)]">{pagesContent.about.badge}</span>
              <h1 className="editable-display mt-3 text-3xl font-bold sm:text-4xl">About {SITE_CONFIG.name}</h1>
              <div className="mt-1 h-[3px] w-12 bg-[var(--slot4-accent)]" />
              <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--slot4-muted-text)]">{pagesContent.about.description}</p>
              <div className="mt-6 space-y-3 text-sm leading-7 text-[var(--slot4-muted-text)]">
                {pagesContent.about.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
            </article>
            <aside className="space-y-4">
              {pagesContent.about.values.map((value) => (
                <div key={value.title} className="rounded-md border border-[var(--editable-border)] bg-white p-5">
                  <h2 className="editable-display text-lg font-bold">{value.title}</h2>
                  <div className="mt-1 h-[3px] w-8 bg-[var(--slot4-accent)]" />
                  <p className="mt-3 text-sm leading-7 text-[var(--slot4-muted-text)]">{value.description}</p>
                </div>
              ))}
            </aside>
          </section>
        </div>
      </main>
    </EditableSiteShell>
  )
}
