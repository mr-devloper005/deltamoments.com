'use client'

import { Building2, FileText, Image as ImageIcon, Mail, MapPin, Phone, Sparkles, Bookmark } from 'lucide-react'
import { pagesContent } from '@/editable/content/pages.content'
import { getFactoryState } from '@/design/factory/get-factory-state'
import { getProductKind } from '@/design/factory/get-product-kind'
import { EditableContactLeadForm } from '@/editable/components/EditableContactLeadForm'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'

function getLanes(kind: ReturnType<typeof getProductKind>) {
  if (kind === 'directory') {
    return [
      { icon: Building2, title: 'Business onboarding', body: 'Add listings, verify operational details, and bring your business online quickly.' },
      { icon: Phone, title: 'Partnership support', body: 'Talk through bulk publishing, local growth, and operational setup questions.' },
      { icon: MapPin, title: 'Coverage requests', body: 'Need a new geography or category? We can shape the directory around it.' },
    ]
  }
  if (kind === 'editorial') {
    return [
      { icon: FileText, title: 'Editorial submissions', body: 'Pitch essays, columns, and long-form ideas that fit the publication.' },
      { icon: Mail, title: 'Newsletter partnerships', body: 'Coordinate sponsorships, collaborations, and issue-level campaigns.' },
      { icon: Sparkles, title: 'Contributor support', body: 'Get help with voice, formatting, and publication workflow questions.' },
    ]
  }
  if (kind === 'visual') {
    return [
      { icon: ImageIcon, title: 'Creator collaborations', body: 'Discuss gallery launches, creator features, and visual campaigns.' },
      { icon: Sparkles, title: 'Licensing and use', body: 'Reach out about usage rights, commercial requests, and visual partnerships.' },
      { icon: Mail, title: 'Media kits', body: 'Request creator decks, editorial support, or visual feature placement.' },
    ]
  }
  return [
    { icon: Bookmark, title: 'Content submissions', body: 'Suggest resources, articles, and links worth publishing.' },
    { icon: Mail, title: 'Partnership inquiries', body: 'Coordinate content projects, sponsored features, and collaboration programs.' },
    { icon: Sparkles, title: 'Contributor support', body: 'Need help with submissions, formatting, or publishing workflow?' },
  ]
}

export default function ContactPage() {
  const { recipe } = getFactoryState()
  const productKind = getProductKind(recipe)
  const lanes = getLanes(productKind)

  return (
    <EditableSiteShell>
      <main className="bg-[var(--slot4-page-bg)] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[var(--editable-container)]">
          <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--slot4-accent)]">{pagesContent.contact.eyebrow}</span>
              <h1 className="editable-display mt-3 text-3xl font-bold sm:text-4xl">{pagesContent.contact.title}</h1>
              <div className="mt-1 h-[3px] w-12 bg-[var(--slot4-accent)]" />
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--slot4-muted-text)]">{pagesContent.contact.description}</p>
              <div className="mt-6 space-y-3">
                {lanes.map((lane) => (
                  <div key={lane.title} className="rounded-md border border-[var(--editable-border)] bg-white p-4">
                    <lane.icon className="h-5 w-5 text-[var(--slot4-accent)]" />
                    <h2 className="editable-display mt-2 text-lg font-bold">{lane.title}</h2>
                    <p className="mt-1 text-sm leading-7 text-[var(--slot4-muted-text)]">{lane.body}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-md border border-[var(--editable-border)] bg-white p-6">
              <h2 className="editable-display text-xl font-bold">{pagesContent.contact.formTitle}</h2>
              <div className="mt-1 h-[3px] w-8 bg-[var(--slot4-accent)]" />
              <EditableContactLeadForm />
            </div>
          </section>
        </div>
      </main>
    </EditableSiteShell>
  )
}
