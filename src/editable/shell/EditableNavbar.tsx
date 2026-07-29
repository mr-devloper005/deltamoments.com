'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, Search, UserPlus, LogIn, X, PlusCircle, ChevronDown, User } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { globalContent } from '@/editable/content/global.content'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'

export function EditableNavbar() {
  const [open, setOpen] = useState(false)
  const [catOpen, setCatOpen] = useState(false)
  const pathname = usePathname()
  const { session, logout } = useEditableLocalAuthSession()
  const navItems = useMemo(
    () => SITE_CONFIG.tasks.filter((task) => task.enabled && task.key !== 'profile').map((task) => ({ label: task.label, href: task.route })),
    []
  )

  return (
    <header className="sticky top-0 z-50">
      {/* Top date bar */}
      <div className="bg-[#1a1a1a] px-4 py-1.5 text-xs text-gray-400">
        <div className="mx-auto flex max-w-[var(--editable-container)] items-center justify-between">
          <span>{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
          <div className="flex items-center gap-4">
            {session ? (
              <span className="text-white">{session.name}</span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Main header with dark bg */}
      <div className="bg-[var(--editable-nav-bg)] text-[var(--editable-nav-text)]">
        <div className="mx-auto flex max-w-[var(--editable-container)] items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="group flex items-center gap-3">
            <img src="/favicon.png?v=20260413" alt={SITE_CONFIG.name} className="h-14 w-auto object-contain" />
            <div>
              <span className="editable-display block text-2xl font-bold leading-none text-white">{SITE_CONFIG.name}</span>
              <span className="mt-0.5 block text-[11px] font-medium uppercase tracking-[0.15em] text-gray-400">
                {globalContent.nav?.tagline || SITE_CONFIG.tagline}
              </span>
            </div>
          </Link>

          <div className="hidden items-center gap-3 md:flex">
            {session ? (
              <>
                <Link href="/create" className="flex items-center gap-1.5 rounded bg-[var(--slot4-accent)] px-4 py-2 text-sm font-bold text-white transition hover:brightness-110">
                  <PlusCircle className="h-4 w-4" /> Create
                </Link>
                <button type="button" onClick={logout} className="rounded border border-gray-600 px-4 py-2 text-sm font-medium text-gray-300 transition hover:border-gray-400 hover:text-white">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="flex items-center gap-1.5 rounded border border-gray-600 px-4 py-2 text-sm font-medium text-gray-300 transition hover:border-gray-400 hover:text-white">
                  <LogIn className="h-4 w-4" /> Login
                </Link>
                <Link href="/signup" className="flex items-center gap-1.5 rounded bg-[var(--slot4-accent)] px-4 py-2 text-sm font-bold text-white transition hover:brightness-110">
                  <UserPlus className="h-4 w-4" /> Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded border border-gray-600 p-2 text-white md:hidden"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Navigation bar - red bg like reference */}
      <nav className="bg-[var(--slot4-accent)] text-white shadow-md">
        <div className="mx-auto flex max-w-[var(--editable-container)] items-center px-4 sm:px-6 lg:px-8">
          {/* Category dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setCatOpen((v) => !v)}
              className="flex items-center gap-1.5 border-r border-white/20 py-3 pr-4 text-sm font-bold transition hover:bg-white/10"
            >
              Category <ChevronDown className={`h-4 w-4 transition ${catOpen ? 'rotate-180' : ''}`} />
            </button>
            {catOpen ? (
              <div className="absolute left-0 top-full z-50 min-w-[200px] rounded-b-md bg-white py-2 shadow-lg">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setCatOpen(false)}
                    className="block px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 hover:text-[var(--slot4-accent)]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          {/* Nav links */}
          <div className="hidden items-stretch lg:flex">
            {[
              { label: 'Home', href: '/' },
              ...navItems.slice(0, 5),
              { label: 'About', href: '/about' },
              { label: 'Contact', href: '/contact' },
            ].map((item) => {
              const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(`${item.href}/`))
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center px-4 py-3 text-sm font-bold transition ${
                    active ? 'bg-white/20' : 'hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </div>

          {/* Search icon */}
          <form action="/search" className="ml-auto flex items-center">
            <button type="submit" className="p-3 transition hover:bg-white/10" aria-label="Search">
              <Search className="h-5 w-5" />
            </button>
          </form>
        </div>
      </nav>

      {/* Mobile menu */}
      {open ? (
        <div className="bg-[var(--editable-nav-bg)] px-4 py-4 lg:hidden">
          <form action="/search" className="mb-4 flex items-center gap-2 rounded bg-[#3a3a3a] px-3 py-2">
            <Search className="h-4 w-4 text-gray-400" />
            <input name="q" type="search" placeholder="Search..." className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-gray-500" />
          </form>
          <div className="grid gap-1">
            {[
              { label: 'Home', href: '/' },
              ...navItems,
              { label: 'About', href: '/about' },
              { label: 'Contact', href: '/contact' },
              ...(session
                ? [{ label: 'Create', href: '/create' }]
                : [{ label: 'Login', href: '/login' }, { label: 'Sign Up', href: '/signup' }]),
            ].map((item) => {
              const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(`${item.href}/`))
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded px-4 py-2.5 text-sm font-bold ${
                    active ? 'bg-[var(--slot4-accent)] text-white' : 'text-gray-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
            {session ? (
              <button type="button" onClick={() => { logout(); setOpen(false) }} className="rounded px-4 py-2.5 text-left text-sm font-bold text-gray-400 hover:text-white">
                Logout
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  )
}
