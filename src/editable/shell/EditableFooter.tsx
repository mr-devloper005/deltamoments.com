'use client'

import Link from 'next/link'
import { SITE_CONFIG } from '@/lib/site-config'
import { globalContent } from '@/editable/content/global.content'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'

export function EditableFooter() {
  const year = new Date().getFullYear()
  const { session, logout } = useEditableLocalAuthSession()

  return (
    <footer className="bg-[var(--editable-footer-bg)] text-[var(--editable-footer-text)]">
      <div className="mx-auto grid max-w-[var(--editable-container)] gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-3 lg:px-8">
        {/* Brand column */}
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <img src="/favicon.png?v=20260413" alt={SITE_CONFIG.name} className="h-16 w-auto object-contain" />
          </Link>
          <p className="mt-4 text-sm leading-7 text-gray-400">
            {globalContent.footer?.description || SITE_CONFIG.description}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {!session ? (
              <>
                <Link href="/signup" className="rounded bg-[var(--slot4-accent)] px-4 py-2 text-sm font-bold text-white transition hover:brightness-110">Write for Us</Link>
                <Link href="/contact" className="rounded border border-gray-600 px-4 py-2 text-sm font-bold text-gray-300 transition hover:border-gray-400 hover:text-white">Contact Us</Link>
              </>
            ) : (
              <>
                <Link href="/create" className="rounded bg-[var(--slot4-accent)] px-4 py-2 text-sm font-bold text-white transition hover:brightness-110">Create Post</Link>
                <Link href="/contact" className="rounded border border-gray-600 px-4 py-2 text-sm font-bold text-gray-300 transition hover:border-gray-400 hover:text-white">Contact Us</Link>
              </>
            )}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-lg font-bold text-white">{SITE_CONFIG.name}</h3>
          <div className="mt-1 mb-3 h-[3px] w-12 bg-[var(--slot4-accent)]" />
          <div className="grid gap-2">
            {[
              ['About Us', '/about'],
              ['Contact Us', '/contact'],
              ...(session
                ? [['Create', '/create']]
                : [['Login', '/login'], ['Sign up', '/signup']]),
              ['Search', '/search'],
            ].map(([label, href]) => (
              <Link key={href} href={href} className="text-sm text-gray-400 transition hover:text-[var(--slot4-accent)]">
                {label}
              </Link>
            ))}
            {session ? (
              <button type="button" onClick={logout} className="text-left text-sm text-gray-400 transition hover:text-[var(--slot4-accent)]">
                Logout
              </button>
            ) : null}
          </div>
        </div>

        {/* About */}
        <div>
          <h3 className="text-lg font-bold text-white">About {SITE_CONFIG.name}</h3>
          <div className="mt-1 mb-3 h-[3px] w-12 bg-[var(--slot4-accent)]" />
          <p className="text-sm leading-7 text-gray-400">
            {SITE_CONFIG.name} is your go-to platform for insightful articles, business listings, and community-driven content across multiple categories.
          </p>
        </div>
      </div>

      {/* Bottom copyright */}
      <div className="border-t border-gray-700 bg-[#1a1a1a]">
        <div className="mx-auto max-w-[var(--editable-container)] px-4 py-4 text-center text-sm text-gray-500">
          &copy; {year} {SITE_CONFIG.name}. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
