import type { CSSProperties } from 'react'
import type { TaskKey } from '@/lib/site-config'

export type TaskTheme = {
  kicker: string
  note: string
  dark: boolean
  fontDisplay: string
  fontBody: string
  bg: string
  surface: string
  raised: string
  text: string
  muted: string
  line: string
  accent: string
  accentSoft: string
  onAccent: string
  glow: string
  radius: string
}

const SITE_FONT = "'Roboto', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"
const DISPLAY_FONT = "'Roboto Slab', Georgia, serif"

const base = {
  dark: false,
  fontDisplay: DISPLAY_FONT,
  fontBody: SITE_FONT,
  bg: '#f0f0f0',
  surface: '#ffffff',
  raised: '#f5f5f5',
  text: '#1a1a1a',
  muted: '#555555',
  line: '#ddd',
  accent: '#c9302c',
  accentSoft: '#fbe9e9',
  onAccent: '#ffffff',
  glow: 'rgba(201,48,44,0.06)',
  radius: '0.375rem',
} satisfies Omit<TaskTheme, 'kicker' | 'note'>

export const taskThemes: Record<TaskKey, TaskTheme> = {
  article: { ...base, kicker: 'Articles', note: 'In-depth reads, guides, and expert insights.' },
  listing: { ...base, kicker: 'Businesses', note: 'Find and connect with businesses and services.' },
  classified: { ...base, kicker: 'Classifieds', note: 'Browse offers, deals, and opportunities.' },
  image: { ...base, kicker: 'Gallery', note: 'Visual stories and image collections.' },
  sbm: { ...base, kicker: 'Bookmarks', note: 'Curated resources and useful links.' },
  pdf: { ...base, kicker: 'Documents', note: 'Downloadable guides, reports, and references.' },
  profile: { ...base, kicker: 'Profiles', note: 'Discover contributors and businesses.' },
}

export function getTaskTheme(task: TaskKey): TaskTheme {
  return taskThemes[task] || taskThemes.article
}

export function taskThemeStyle(task: TaskKey): CSSProperties {
  const t = getTaskTheme(task)
  return {
    '--tk-bg': t.bg,
    '--tk-surface': t.surface,
    '--tk-raised': t.raised,
    '--tk-text': t.text,
    '--tk-muted': t.muted,
    '--tk-line': t.line,
    '--tk-accent': t.accent,
    '--tk-accent-soft': t.accentSoft,
    '--tk-on-accent': t.onAccent,
    '--tk-glow': t.glow,
    '--tk-radius': t.radius,
    '--slot4-accent': t.accent,
    '--slot4-accent-fill': t.accent,
    '--editable-font-display': t.fontDisplay,
    '--editable-font-body': t.fontBody,
    fontFamily: t.fontBody,
  } as CSSProperties
}
