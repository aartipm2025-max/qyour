'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

/**
 * Mobile-only sticky bottom bar with the quiz action (home page only).
 * Hidden while the hero button (#hero-cta) is on screen.
 * Sets html[data-sticky-cta] so the chat launcher can sit above it.
 */
export default function StickyCta() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const target = document.getElementById('hero-cta')
    if (!target) return
    const io = new IntersectionObserver(([entry]) => setShow(!entry.isIntersecting), { threshold: 0 })
    io.observe(target)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    document.documentElement.dataset.stickyCta = show ? 'on' : 'off'
    return () => {
      delete document.documentElement.dataset.stickyCta
    }
  }, [show])

  return (
    <div
      className={`md:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur-sm border-t border-black/10 px-4 py-3 transition-transform duration-300 ${
        show ? 'translate-y-0' : 'translate-y-full'
      }`}
      aria-hidden={!show}
    >
      <Link href="/quiz" className="btn-primary w-full" tabIndex={show ? 0 : -1}>
        Check your fit - 2 min
      </Link>
    </div>
  )
}
