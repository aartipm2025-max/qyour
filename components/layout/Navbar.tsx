'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'

const navLinks = [
  { label: 'How It Works',     href: '/how-it-works' },
  { label: 'The Supplement',   href: '/product' },
  { label: 'Clinical Study',   href: '/clinical-study' },
  { label: 'How Our AI Works', href: '/how-our-ai-works' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 16)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        scrolled
          ? 'bg-white/95 backdrop-blur-sm border-b border-black/[0.06]'
          : 'bg-white/80 backdrop-blur-sm',
      )}
    >
      {/* Site-wide prototype banner: always visible, never collapsible */}
      <div role="note" className="bg-black text-white/90 px-4 py-2 text-center font-inter text-[11px] tracking-[0.02em] leading-snug">
        QYOUR&apos;s launch website. The product was never delivered, so it never went live. Nothing is for sale. Not medical advice.
      </div>

      <div className="container-content">
        <nav className="flex items-center justify-between h-16 md:h-20 px-4 md:px-6">

          {/* Logo */}
          <Link href="/" className="inline-flex items-center min-h-[44px] font-playfair text-xl font-normal text-black tracking-[0.18em] shrink-0">
            QYOUR
          </Link>

          {/* Center nav links */}
          <ul className="hidden lg:flex items-center gap-8">
            {navLinks.map(link => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="font-inter text-[15px] text-brown-800 hover:text-black hover:underline underline-offset-[6px] decoration-1 transition-colors duration-200"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            {/* Quiz action (same label as the home hero and mobile sticky bar) */}
            <Link href="/quiz" className="hidden md:inline-flex btn-primary px-6 text-[15px] whitespace-nowrap">
              Check your fit - 2 min
            </Link>

            {/* Mobile hamburger */}
            <button
              onClick={() => setOpen(!open)}
              className="lg:hidden w-11 h-11 -mr-2 flex items-center justify-center text-black hover:text-neutral-600 transition-colors"
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </nav>

        {/* Mobile menu */}
        {open && (
          <div className="lg:hidden bg-white border-t border-black/[0.06] px-4 pb-6 pt-4 space-y-1">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="block py-3.5 font-inter text-[17px] text-black hover:text-neutral-600 border-b border-black/[0.06] transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4">
              {/* Same button as desktop */}
              <Link href="/quiz" className="btn-primary w-full" onClick={() => setOpen(false)}>
                Check your fit - 2 min
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
