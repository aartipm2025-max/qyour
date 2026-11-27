'use client'

import { useState, useRef, useEffect } from 'react'
import { X, Send, Loader2, MessageCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ChatResponse } from '@/lib/ai/types'

type Message = {
  role: 'user' | 'assistant'
  content: string
  sources?: { id: string; title: string }[]
  disclaimer?: string
  alert?: boolean
  emergency?: boolean
  retry?: boolean
}

const GREETING = `Hi! I'm QYOUR's AI assistant. I'm not a doctor. I answer only from QYOUR's approved information:
• The study facts and key ingredients
• How QYOUR works
• General diet and activity guidance

What would you like to know?`

function toMessage(data: ChatResponse): Message {
  switch (data.kind) {
    case 'answer':
      return { role: 'assistant', content: data.answer, sources: data.sources, disclaimer: data.disclaimer }
    case 'escalate':
      return { role: 'assistant', content: [data.message, ...data.reasons].join('\n'), alert: true, emergency: data.level === 'emergency' }
    case 'doctor_first':
    case 'refused':
      return { role: 'assistant', content: data.message, alert: true }
    case 'not_found':
    case 'blocked':
      return { role: 'assistant', content: data.message, disclaimer: data.disclaimer }
    case 'error':
      return { role: 'assistant', content: data.message, retry: true }
  }
}

export default function FloatingChat() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: GREETING },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  const ask = async (history: Message[]) => {
    setLoading(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Send only text; skip the greeting and error notes.
        body: JSON.stringify({
          messages: history.slice(1).filter(m => !m.retry).map(m => ({ role: m.role, content: m.content })),
        }),
      })
      const data: ChatResponse = await res.json()
      setMessages(prev => [...prev, toMessage(data)])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, we couldn't reach the AI right now. Please try again in a moment.", retry: true }])
    } finally {
      setLoading(false)
    }
  }

  const send = async () => {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    const updated = [...messages, { role: 'user' as const, content: text }]
    setMessages(updated)
    await ask(updated)
  }

  const retry = async () => {
    if (loading) return
    const withoutError = messages.filter((m, i) => !(m.retry && i === messages.length - 1))
    setMessages(withoutError)
    await ask(withoutError)
  }

  return (
    <>
      {/* Chat launcher: a small round icon button. On the home page (mobile) it sits above the sticky bar. */}
      <button
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Close chat' : 'Open chat: ask about QYOUR, diet or activity'}
        aria-expanded={open}
        className={cn(
          'chat-launcher fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50',
          'w-11 h-11 md:w-12 md:h-12 rounded-full',
          'bg-black text-white shadow-modal',
          'flex items-center justify-center',
          'transition-colors duration-200 hover:bg-neutral-800',
        )}
      >
        {open ? <X size={18} aria-hidden="true" /> : <MessageCircle size={20} strokeWidth={1.75} aria-hidden="true" />}
      </button>

      {/* Chat window */}
      {open && (
        <div className="chat-window fixed bottom-[72px] right-4 md:bottom-[84px] md:right-6 z-50 w-[360px] max-w-[calc(100vw-2rem)] bg-white rounded-xl3 shadow-modal flex flex-col overflow-hidden animate-fade-up">
          {/* Header */}
          <div className="bg-black px-5 py-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <span className="font-inter text-xs font-bold text-white">Q</span>
            </div>
            <div>
              <p className="font-inter text-sm font-semibold text-white">QYOUR Assistant</p>
              <p className="font-inter text-xs text-white/70">AI · not a doctor · approved information only</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 max-h-80" aria-live="polite">
            {messages.map((msg, i) => (
              <div key={i} className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                <div
                  className={cn(
                    'max-w-[85%] px-4 py-2.5 rounded-xl2 text-sm font-inter leading-relaxed whitespace-pre-line',
                    msg.role === 'user'
                      ? 'bg-black text-white rounded-br-sm'
                      : msg.alert
                        ? 'bg-white text-black border border-black rounded-bl-sm font-medium'
                        : 'bg-cream-100 text-black rounded-bl-sm',
                  )}
                >
                  {msg.content}
                  {msg.emergency && (
                    <a href="tel:112" className="mt-2 block text-center rounded-pill bg-black text-white py-2 font-semibold">
                      Call 112
                    </a>
                  )}
                  {msg.sources && msg.sources.length > 0 && (
                    <p className="mt-2 text-xs text-neutral-600">
                      Source: {msg.sources.map(s => s.title).join(', ')}
                    </p>
                  )}
                  {msg.disclaimer && (
                    <p className="mt-2 text-xs text-neutral-600 italic">{msg.disclaimer}</p>
                  )}
                  {msg.retry && i === messages.length - 1 && (
                    <button onClick={retry} className="mt-2 block text-xs font-semibold underline underline-offset-2">
                      Try again
                    </button>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-cream-100 px-4 py-2.5 rounded-xl2 rounded-bl-sm">
                  <Loader2 size={16} className="text-black animate-spin" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="border-t border-cream-200 px-4 py-3 flex gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="Ask about QYOUR, diet or activity..."
              aria-label="Your question"
              maxLength={1500}
              className="flex-1 bg-cream-50 border border-cream-200 rounded-pill px-4 py-2 text-sm font-inter text-black placeholder:text-neutral-500 focus:outline-none focus:border-black"
            />
            <button
              onClick={send}
              disabled={!input.trim() || loading}
              aria-label="Send"
              className="w-9 h-9 rounded-full bg-black flex items-center justify-center text-white hover:bg-neutral-800 disabled:opacity-40 transition-colors shrink-0"
            >
              <Send size={15} />
            </button>
          </div>
        </div>
      )}
    </>
  )
}
