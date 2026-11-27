'use client'

import { useId, useState, type ReactNode } from 'react'
import { Plus, Minus } from 'lucide-react'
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
 * Accessible disclosure row: a divider, a heading and a one-line summary, details collapsed by default.
 * The trigger is a native <button> (Enter/Space), with aria-expanded/aria-controls and a 56px tap area.
 * Never use this for the banner, disclaimers, safety or doctor messages, or the single-arm study limitation.
 */
export default function Expandable({ title, summary, children, as = 'h2', className }: Props) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const panelId = `${id}-panel`
  const Heading = as

  return (
    <div className={cn('border-t border-black/[0.12] last:border-b', className)}>
      <Heading className={as === 'h2' ? 'heading-3' : 'font-playfair text-[1.25rem] md:text-[1.375rem] leading-snug font-normal text-brown-900'}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen(o => !o)}
          className="w-full flex items-start justify-between gap-6 text-left min-h-[56px] pt-6 pb-1"
        >
          <span>{title}</span>
          {open ? (
            <Minus size={20} strokeWidth={1.5} aria-hidden="true" className="shrink-0 mt-1.5" />
          ) : (
            <Plus size={20} strokeWidth={1.5} aria-hidden="true" className="shrink-0 mt-1.5" />
          )}
        </button>
      </Heading>
      {summary && <p className="body-sm pb-6 pr-10">{summary}</p>}
      <div id={panelId} role="region" aria-label={title} hidden={!open} className={cn('pb-8 body-base', !summary && 'pt-4')}>
        {children}
      </div>
    </div>
  )
}
