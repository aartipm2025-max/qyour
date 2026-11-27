'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Loader2, Check } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import PathProgress from '@/components/ui/PathProgress'
import { track } from '@/lib/track'
import { QUESTIONS as questions, NONE_OF_THESE, type QuizAnswers } from '@/lib/quiz'
import type { QuizResponse } from '@/lib/ai/types'
import { AI_DISCLAIMER } from '@/lib/safety/disclaimer'
import { routeQuiz } from '@/lib/safety/routing'

// Routing (red flags, doctor-first) is decided on the server in /api/quiz, in code, before any AI call.
// This page only presents the result. The reason lines for doctor-first use the same shared rules.

const DOCTOR_FIRST_REASONS: Record<string, string> = {
  insulin: 'You use insulin.',
  multiple_medicines: 'You take more than one diabetes medicine.',
  hba1c_above_7_5_or_unknown: 'Your latest HbA1c is above 7.5%, or not known.',
  diagnosis_unknown: 'You are not sure of your diagnosis.',
  warning_symptom: 'You have a warning symptom.',
}

const AUTO_ADVANCE_MS = 250
const ERROR_MESSAGE = "Sorry, we couldn't reach the AI right now. Please try again in a moment."

export default function QuizPage() {
  const [consent, setConsent] = useState(false)
  const [started, setStarted] = useState(false)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<QuizAnswers>({})
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<QuizResponse | null>(null)
  const [showWaitlist, setShowWaitlist] = useState(false)
  const [waitlistDone, setWaitlistDone] = useState(false)

  const headingRef = useRef<HTMLHeadingElement>(null)
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([])
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const q = questions[step]
  const isLast = step === questions.length - 1
  const emergency = result?.kind === 'escalate' && result.level === 'emergency'

  // Move focus to the new question (keyboard and screen-reader users) and clear any pending auto-advance.
  useEffect(() => {
    if (started && !result) headingRef.current?.focus()
    return () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current)
    }
  }, [step, started, result])

  // Emergency result: hide the chat launcher so nothing competes with "Call 112 now".
  useEffect(() => {
    if (!emergency) return
    document.documentElement.dataset.focusMode = 'on'
    return () => {
      delete document.documentElement.dataset.focusMode
    }
  }, [emergency])

  useEffect(() => {
    if (result) window.scrollTo({ top: 0 })
  }, [result])

  const submit = async (finalAnswers: QuizAnswers) => {
    track('quiz_completed')
    setLoading(true)
    let data: QuizResponse
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: finalAnswers }),
      })
      data = await res.json()
    } catch {
      data = { kind: 'error', message: ERROR_MESSAGE }
    }
    if (data.kind === 'escalate' || data.kind === 'doctor_first' || (data.kind === 'plan' && data.route === 'meds')) {
      track('routed_to_doctor')
    }
    setResult(data)
    setLoading(false)
  }

  const chooseSingle = (option: string) => {
    const next = { ...answers, [q.id]: option }
    setAnswers(next)
    // Auto-advance on single-choice questions (the last one waits for "See my plan").
    if (!isLast) {
      if (advanceTimer.current) clearTimeout(advanceTimer.current)
      advanceTimer.current = setTimeout(() => setStep(s => s + 1), AUTO_ADVANCE_MS)
    }
  }

  const toggleMulti = (option: string) => {
    const current = (answers[q.id] as string[]) || []
    let nextValue: string[]
    if (option === NONE_OF_THESE) {
      nextValue = current.includes(option) ? [] : [option]
    } else {
      const without = current.filter(o => o !== NONE_OF_THESE)
      nextValue = without.includes(option) ? without.filter(o => o !== option) : [...without, option]
    }
    setAnswers({ ...answers, [q.id]: nextValue })
  }

  const isSelected = (option: string) =>
    q.type === 'multi' ? ((answers[q.id] as string[]) || []).includes(option) : answers[q.id] === option

  const answered = q?.type === 'multi' ? ((answers[q.id] as string[]) || []).length > 0 : !!answers[q?.id]

  const goNext = () => {
    if (!answered) return
    if (isLast) submit(answers)
    else setStep(step + 1)
  }

  const goBack = () => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current)
    if (step === 0) setStarted(false)
    else setStep(step - 1)
  }

  // Arrow keys move between options (radio-group pattern); Enter/Space select.
  const onOptionsKeyDown = (e: React.KeyboardEvent) => {
    const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft']
    if (!keys.includes(e.key)) return
    e.preventDefault()
    const buttons = optionRefs.current.filter(Boolean) as HTMLButtonElement[]
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement)
    const delta = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1
    buttons[(i + delta + buttons.length) % buttons.length]?.focus()
  }

  const joinWaitlist = (e: React.FormEvent) => {
    e.preventDefault()
    // Prototype: nothing is stored or sent. Only the anonymous event name is tracked.
    track('waitlist_joined')
    setWaitlistDone(true)
  }

  // ── Loading ───────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center pt-24 px-4">
        <div className="text-center space-y-5" role="status">
          <Loader2 size={28} className="animate-spin mx-auto" aria-hidden="true" />
          <p className="body-base">Checking your answers and preparing your plan…</p>
        </div>
      </div>
    )
  }

  // ── Result C: emergency (full black section, one action) ──
  if (result?.kind === 'escalate' && result.level === 'emergency') {
    return (
      <section className="band min-h-[calc(100vh-113px)] px-4 md:px-6 pt-28 md:pt-36 pb-24" aria-labelledby="emergency-title">
        <div className="container-content max-w-2xl space-y-8">
          <p className="eyebrow text-white/75">Emergency</p>
          <h1 id="emergency-title" className="sr-only">Call 112 now</h1>
          <a href="tel:112" className="btn-inverse w-full sm:w-auto h-[72px] px-12 text-[26px] md:text-[30px] font-playfair font-normal">
            Call 112 now
          </a>
          <div className="space-y-4">
            <p className="font-inter text-[20px] md:text-[22px] leading-snug text-white">{result.message}</p>
            <ul className="divide-y divide-white/20 border-y border-white/20">
              {result.reasons.map(r => (
                <li key={r} className="py-4 font-inter text-[17px] md:text-[18px] text-white/90">{r}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    )
  }

  // ── Result B: doctor first, or a non-emergency red flag ──
  if (result?.kind === 'escalate' || result?.kind === 'doctor_first') {
    const reasons =
      result.kind === 'escalate'
        ? result.reasons
        : (() => {
            const r = routeQuiz(answers)
            return r.kind === 'doctor_first' ? r.reasons.map(id => DOCTOR_FIRST_REASONS[id]).filter(Boolean) : []
          })()
    return (
      <div className="pt-24 md:pt-28">
        <div className="px-4 md:px-6 pb-8">
          <div className="container-content max-w-2xl">
            <PathProgress current={3} />
          </div>
        </div>
        <section className="bg-neutral-100 px-4 md:px-6 py-14 md:py-20" aria-labelledby="doctor-title">
          <div className="container-content max-w-2xl space-y-8">
            <h1 id="doctor-title" className="heading-2">{result.message}</h1>
            {reasons.length > 0 && (
              <div>
                <h2 className="font-inter text-[15px] font-semibold text-brown-900 mb-1">Why</h2>
                <ul className="divide-y divide-black/10 border-y border-black/10">
                  {reasons.map(r => (
                    <li key={r} className="py-3.5 body-base">{r}</li>
                  ))}
                </ul>
              </div>
            )}
            <p className="body-base">No plan is shown. A doctor can look at your situation properly. If you feel very unwell, call 112.</p>
            <Link href="/doctor-booking" className="btn-primary w-full sm:w-auto">
              Book a doctor (demo)
            </Link>
          </div>
        </section>
      </div>
    )
  }

  // ── Error ─────────────────────────────────────────────────
  if (result?.kind === 'error') {
    return (
      <section className="px-4 md:px-6 pt-28 md:pt-36 pb-24">
        <div className="container-content max-w-2xl space-y-6" role="alert">
          <h1 className="heading-2">We couldn&apos;t create your plan</h1>
          <p className="body-base">{result.message}</p>
          <button onClick={() => submit(answers)} className="btn-primary">Try again</button>
        </div>
      </section>
    )
  }

  // ── Result A: your plan (fit, or a single tablet) ────────
  if (result?.kind === 'plan') {
    return (
      <section className="px-4 md:px-6 pt-24 md:pt-28 pb-24">
        <div className="container-content max-w-2xl space-y-12">
          <PathProgress current={waitlistDone ? 4 : 2} />

          <header className="space-y-4">
            <h1 className="heading-1">Your plan</h1>
            <p className="body-lg">
              {result.fallback
                ? 'General tips from our approved guidance (the AI answer was not used).'
                : 'General diet and activity suggestions from an AI model.'}
            </p>
          </header>

          {result.route === 'meds' && (
            <p role="alert" className="font-inter text-[19px] md:text-[20px] font-semibold text-brown-900 border-l-2 border-black pl-5">
              {result.medsLine}
            </p>
          )}

          {[
            { title: 'Diet', tips: result.dietTips },
            { title: 'Activity', tips: result.activityTips },
          ].map(group => (
            <div key={group.title}>
              <h2 className="heading-3 mb-3">{group.title}</h2>
              <ul className="divide-y divide-black/10 border-y border-black/10">
                {group.tips.map((tip, i) => (
                  <li key={i} className="flex gap-4 py-4 body-base">
                    <Check size={18} strokeWidth={1.75} className="shrink-0 mt-1" aria-hidden="true" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <p role="note" className="font-inter text-[16px] font-medium text-brown-900">{result.disclaimer}</p>

          <div className="border-t border-black/[0.12] pt-8 space-y-4">
            <h2 className="heading-3">Next steps</h2>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-8">
              <Link href="/doctor-booking" className="btn-primary w-full sm:w-auto">
                Talk to a doctor (demo)
              </Link>
              {result.route === 'fit' && !showWaitlist && !waitlistDone && (
                <button onClick={() => setShowWaitlist(true)} className="link justify-center sm:justify-start">
                  Join the launch waitlist
                </button>
              )}
              <Link href="/dashboard" className="link justify-center sm:justify-start">
                Track your readings (demo)
              </Link>
            </div>
          </div>

          {result.route === 'fit' && (showWaitlist || waitlistDone) && (
            <div className="border-t border-black/[0.12] pt-8 space-y-5">
              <div>
                <h2 className="heading-3">Join the launch waitlist</h2>
                <p className="eyebrow mt-2">Prototype: not stored</p>
              </div>
              {waitlistDone ? (
                <p role="status" className="body-base">Thanks. This is a prototype, so nothing was saved or sent.</p>
              ) : (
                <form onSubmit={joinWaitlist} className="space-y-6">
                  <div>
                    <label htmlFor="wl-name" className="font-inter text-[15px] font-medium text-brown-900 block">Name</label>
                    <input id="wl-name" required minLength={2} className="input-base" autoComplete="name" />
                  </div>
                  <div>
                    <label htmlFor="wl-email" className="font-inter text-[15px] font-medium text-brown-900 block">Email</label>
                    <input id="wl-email" type="email" required className="input-base" autoComplete="email" />
                  </div>
                  <button type="submit" className="btn-primary w-full sm:w-auto">Join the launch waitlist</button>
                </form>
              )}
            </div>
          )}
        </div>
      </section>
    )
  }

  // ── Start: consent + Start ───────────────────────────────
  if (!started) {
    return (
      <section className="px-4 md:px-6 pt-24 md:pt-28 pb-24">
        <div className="container-content max-w-2xl space-y-10">
          <PathProgress current={1} />
          <header className="space-y-4">
            <h1 className="heading-1">Check your fit</h1>
            <p className="body-lg">{questions.length} short questions, about 2 minutes. Safety questions come first.</p>
          </header>
          <div className="border-t border-black/[0.12] pt-8 space-y-8">
            <label className="flex items-start gap-4 cursor-pointer min-h-[44px]">
              <input
                type="checkbox"
                checked={consent}
                onChange={e => setConsent(e.target.checked)}
                className="mt-1 w-6 h-6 accent-black shrink-0"
              />
              <span className="body-base">
                Your answers are sent to an AI model to create your plan. Nothing is stored. Not medical advice.
              </span>
            </label>
            <button
              onClick={() => {
                if (!consent) return
                setStarted(true)
                track('quiz_started')
              }}
              disabled={!consent}
              className="btn-primary w-full sm:w-auto"
            >
              Start <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    )
  }

  // ── One question per screen ──────────────────────────────
  const progress = Math.round(((step + 1) / questions.length) * 100)
  return (
    <section className="px-4 md:px-6 pt-24 md:pt-28 pb-24">
      <div className="container-content max-w-2xl">
        <div className="flex items-center justify-between gap-4">
          <button onClick={goBack} className="link -ml-0.5">
            <ArrowLeft size={18} aria-hidden="true" /> Back
          </button>
          <p className="font-inter text-[15px] text-brown-400" aria-live="polite">
            Question {step + 1} of {questions.length}
          </p>
        </div>
        <div
          className="h-[3px] bg-black/10 mt-2"
          role="progressbar"
          aria-label="Quiz progress"
          aria-valuemin={1}
          aria-valuemax={questions.length}
          aria-valuenow={step + 1}
        >
          <div className="h-full bg-black transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>

        <h2 ref={headingRef} tabIndex={-1} id="question" className="heading-2 mt-12 mb-8 focus:outline-none">
          {q.question}
        </h2>
        {q.type === 'multi' && <p className="body-sm -mt-5 mb-6">Select all that apply</p>}

        <div
          role={q.type === 'multi' ? 'group' : 'radiogroup'}
          aria-labelledby="question"
          onKeyDown={onOptionsKeyDown}
          className="border-t border-black/[0.12]"
        >
          {q.options.map((option, i) => {
            const selected = isSelected(option)
            return (
              <button
                key={option}
                ref={el => {
                  optionRefs.current[i] = el
                }}
                role={q.type === 'multi' ? 'checkbox' : 'radio'}
                aria-checked={selected}
                tabIndex={q.type === 'multi' || selected || (!answers[q.id] && i === 0) ? 0 : -1}
                onClick={() => (q.type === 'multi' ? toggleMulti(option) : chooseSingle(option))}
                className={cn(
                  'w-full min-h-[60px] flex items-center justify-between gap-4 text-left px-4 -mx-0 py-4',
                  'border-b border-black/[0.12] font-inter text-[17px] md:text-[18px] transition-colors duration-150',
                  selected ? 'bg-neutral-100 font-medium text-black' : 'text-brown-800 hover:bg-neutral-50',
                )}
              >
                <span>{option}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'shrink-0 w-5 h-5 border flex items-center justify-center',
                    q.type === 'multi' ? 'rounded-[3px]' : 'rounded-full',
                    selected ? 'border-black bg-black' : 'border-black/40',
                  )}
                >
                  {selected && (q.type === 'multi' ? <Check size={14} className="text-white" /> : <span className="w-2 h-2 rounded-full bg-white" />)}
                </span>
              </button>
            )
          })}
        </div>

        {(q.type === 'multi' || isLast) && (
          <button onClick={goNext} disabled={!answered} className="btn-primary w-full sm:w-auto mt-10">
            {isLast ? 'See my plan' : 'Continue'} <ArrowRight size={18} aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  )
}
