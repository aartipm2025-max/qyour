'use client'

import { useId, useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

type Props = {
  title: string
  summary?: string
  children: ReactNode
  /** Heading level for the title (default h2). */
  as?: 'h2' | 'h3'
  className?: string
}

/**
 * Accessible disclosure panel. Shows a heading and a one-line summary, with the details collapsed by default.
 * The trigger is a native <button>, so Enter and Space work, and aria-expanded/aria-controls are set.
 * Never use this for the banner, disclaimers, safety or doctor messages, or the single-arm study limitation.
 */
export default function Expandable({ title, summary, children, as = 'h2', className }: Props) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const panelId = `${id}-panel`
  const Heading = as

  return (
    <div className={cn('card p-5 md:p-7', className)}>
      <Heading className={as === 'h2' ? 'heading-3' : 'heading-4'}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen(o => !o)}
          className="w-full flex items-start justify-between gap-4 text-left min-h-[44px] rounded-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-sand-600/20"
        >
          <span>{title}</span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={cn('shrink-0 mt-1 text-brown-400 transition-transform duration-300', open && 'rotate-180')}
          />
        </button>
      </Heading>
      {summary && <p className="body-sm md:text-[14px] text-brown-600 mt-1.5">{summary}</p>}
      <div id={panelId} role="region" aria-label={title} hidden={!open} className="mt-5 pt-5 border-t border-black/[0.06]">
        {children}
      </div>
    </div>
  )
}
