'use client'

import { useState } from 'react'
import { ArrowRight, ArrowLeft, Loader2, CheckCircle, AlertTriangle, Phone } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import PathProgress from '@/components/ui/PathProgress'
import { track } from '@/lib/track'
import { QUESTIONS as questions, NONE_OF_THESE, type QuizAnswers } from '@/lib/quiz'
import type { QuizResponse } from '@/lib/ai/types'
import { AI_DISCLAIMER } from '@/lib/safety/disclaimer'

// Routing (red flags, doctor-first) is decided on the server in /api/quiz, in code, before any AI call.

function Disclaimer() {
  return (
    <p role="note" className="body-sm text-brown-700 text-center border border-gray-200 rounded-xl2 px-4 py-3">
      {AI_DISCLAIMER}
    </p>
  )
}

function BookDoctor() {
  return (
    <Link href="/doctor-booking" className="btn-dark w-full sm:w-auto justify-center">
      Book a doctor consultation <ArrowRight size={16} />
    </Link>
  )
}

export default function QuizPage() {
  const [consent, setConsent] = useState(false)
  const [started, setStarted] = useState(false)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<QuizAnswers>({})
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<QuizResponse | null>(null)
  const [waitlistDone, setWaitlistDone] = useState(false)

  const q = questions[step]
  const progress = Math.round((step / questions.length) * 100)

  const select = (option: string) => {
    if (q.type === 'multi') {
      const current = (answers[q.id] as string[]) || []
      let nextValue: string[]
      if (option === NONE_OF_THESE) {
        nextValue = current.includes(option) ? [] : [option]
      } else {
        const without = current.filter(o => o !== NONE_OF_THESE)
        nextValue = without.includes(option) ? without.filter(o => o !== option) : [...without, option]
      }
      setAnswers({ ...answers, [q.id]: nextValue })
    } else {
      setAnswers({ ...answers, [q.id]: option })
    }
  }

  const isSelected = (option: string) => {
    if (q.type === 'multi') return ((answers[q.id] as string[]) || []).includes(option)
    return answers[q.id] === option
  }

  const canProgress = q?.type === 'multi'
    ? ((answers[q.id] as string[]) || []).length > 0
    : !!answers[q?.id]

  const start = () => {
    if (!consent) return
    setStarted(true)
    track('quiz_started')
  }

  const submit = async () => {
    setLoading(true)
    let data: QuizResponse
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      })
      data = await res.json()
    } catch {
      data = { kind: 'error', message: "Sorry, we couldn't reach the AI right now. Please try again in a moment." }
    }
    if (data.kind === 'escalate' || data.kind === 'doctor_first' || (data.kind === 'plan' && data.route === 'meds')) {
      track('routed_to_doctor')
    }
    setResult(data)
    setLoading(false)
  }

  const next = async () => {
    if (step < questions.length - 1) {
      setStep(step + 1)
      return
    }
    track('quiz_completed')
    await submit()
  }

  const joinWaitlist = (e: React.FormEvent) => {
    e.preventDefault()
    // Prototype: nothing is stored or sent. Only the anonymous event name is tracked.
    track('waitlist_joined')
    setWaitlistDone(true)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center pt-20 px-4">
        <div className="text-center space-y-6 max-w-sm" role="status">
          <div className="w-16 h-16 rounded-full bg-sand-400/40 flex items-center justify-center mx-auto">
            <Loader2 size={32} className="text-sand-600 animate-spin" />
          </div>
          <div className="space-y-2">
            {['Checking your answers...', 'Preparing your diet and activity plan...'].map((msg, i) => (
              <p key={i} className="font-inter text-sm text-brown-600 animate-fade-up" style={{ animationDelay: `${i * 1.2}s` }}>
                {msg}
              </p>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // ── Red flag: doctor now / emergency (no plan, no AI) ─────
  if (result?.kind === 'escalate') {
    const emergency = result.level === 'emergency'
    return (
      <div className="min-h-screen bg-gradient-hero pt-24 pb-16 px-4">
        <div className="container-content max-w-2xl mx-auto space-y-8">
          <PathProgress current={3} />
          <div role="alert" className="card border-2 border-black space-y-4">
            <div className="flex items-center gap-3">
              {emergency ? <Phone size={22} className="shrink-0" /> : <AlertTriangle size={22} className="shrink-0" />}
              <h1 className="heading-3">{result.message}</h1>
            </div>
            <ul className="list-disc pl-5 space-y-1 body-base text-brown-700">
              {result.reasons.map(r => <li key={r}>{r}</li>)}
            </ul>
            <p className="body-base text-brown-700">No plan is shown. A doctor needs to look at this first.</p>
            {emergency && (
              <a href="tel:112" className="btn-dark w-full sm:w-auto justify-center">
                <Phone size={16} /> Call 112
              </a>
            )}
            <BookDoctor />
          </div>
        </div>
      </div>
    )
  }

  // ── Doctor first: no plan, no product ─────────────────────
  if (result?.kind === 'doctor_first') {
    return (
      <div className="min-h-screen bg-gradient-hero pt-24 pb-16 px-4">
        <div className="container-content max-w-2xl mx-auto space-y-8">
          <PathProgress current={3} />
          <div role="alert" className="card border-2 border-black space-y-4">
            <div className="flex items-center gap-3">
              <AlertTriangle size={22} className="shrink-0" />
              <h1 className="heading-3">{result.message}</h1>
            </div>
            <p className="body-base text-brown-700">Based on your answers, no plan is shown. A doctor can look at your situation properly.</p>
            <p className="body-sm text-brown-700 font-medium">If you feel very unwell, contact a doctor or call 112.</p>
            <BookDoctor />
          </div>
        </div>
      </div>
    )
  }

  // ── Friendly error with retry ─────────────────────────────
  if (result?.kind === 'error') {
    return (
      <div className="min-h-screen bg-gradient-hero pt-24 pb-16 px-4">
        <div className="container-content max-w-2xl mx-auto space-y-8">
          <PathProgress current={2} />
          <div role="alert" className="card space-y-4">
            <h1 className="heading-3">We couldn&apos;t create your plan</h1>
            <p className="body-base text-brown-700">{result.message}</p>
            <button onClick={submit} className="btn-dark w-full sm:w-auto">Try again</button>
          </div>
        </div>
      </div>
    )
  }

  // ── Plan (fit users, or a single tablet: lifestyle plan + doctor) ──
  if (result?.kind === 'plan') {
    return (
      <div className="min-h-screen bg-gradient-hero pt-24 pb-16 px-4">
        <div className="container-content max-w-2xl mx-auto space-y-8">
          <PathProgress current={waitlistDone ? 4 : 2} />
          <div className="text-center space-y-3">
            <h1 className="heading-2">Your diet and activity plan</h1>
            <p className="body-base text-brown-700">
              {result.fallback
                ? 'General tips from our approved guidance (the AI answer was not used).'
                : 'General lifestyle suggestions from an AI model.'}
            </p>
          </div>

          <Disclaimer />

          {result.route === 'meds' && (
            <div role="alert" className="card border-2 border-black space-y-4">
              <p className="font-inter text-base font-semibold text-brown-900">{result.medsLine}</p>
              <BookDoctor />
            </div>
          )}

          <div className="card space-y-4">
            <h2 className="heading-4">Diet</h2>
            <ul className="space-y-2">
              {result.dietTips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2 body-sm text-brown-700">
                  <CheckCircle size={14} className="text-sage-600 mt-0.5 shrink-0" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          <div className="card space-y-4">
            <h2 className="heading-4">Activity</h2>
            <ul className="space-y-2">
              {result.activityTips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2 body-sm text-brown-700">
                  <CheckCircle size={14} className="text-sage-600 mt-0.5 shrink-0" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          {result.route === 'fit' && (
            <div className="card space-y-4">
              <h2 className="heading-4">Join the launch waitlist</h2>
              <p className="font-inter text-xs font-semibold tracking-widest uppercase text-taupe-600">Prototype: not stored</p>
              {waitlistDone ? (
                <p role="status" className="body-base text-brown-700">
                  Thanks. This is a prototype, so nothing was saved or sent.
                </p>
              ) : (
                <form onSubmit={joinWaitlist} className="space-y-4">
                  <div>
                    <label htmlFor="wl-name" className="font-inter text-sm font-medium text-brown-800 block mb-2">Name</label>
                    <input id="wl-name" required minLength={2} className="input-base" autoComplete="name" />
                  </div>
                  <div>
                    <label htmlFor="wl-email" className="font-inter text-sm font-medium text-brown-800 block mb-2">Email</label>
                    <input id="wl-email" type="email" required className="input-base" autoComplete="email" />
                  </div>
                  <button type="submit" className="btn-dark w-full justify-center">Join the launch waitlist</button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  // ── Consent before starting ───────────────────────────────
  if (!started) {
    return (
      <div className="min-h-screen bg-gradient-hero pt-24 pb-16 px-4">
        <div className="container-content max-w-2xl mx-auto space-y-8">
          <PathProgress current={1} />
          <div className="card space-y-6">
            <h1 className="heading-2">Check your fit</h1>
            <p className="body-base text-brown-700">{questions.length} short questions, about 2 minutes.</p>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={e => setConsent(e.target.checked)}
                className="mt-1 w-5 h-5 accent-black shrink-0"
              />
              <span className="body-base text-brown-800">
                Your answers are sent to an AI model to create your plan. Nothing is stored. Not medical advice.
              </span>
            </label>
            <button onClick={start} disabled={!consent} className="btn-dark w-full sm:w-auto">
              Start <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-hero pt-24 pb-16 px-4">
      <div className="container-content max-w-2xl mx-auto space-y-8">
        <PathProgress current={1} />

        {/* Question progress */}
        <div className="space-y-2">
          <div className="flex justify-between font-inter text-sm font-medium text-brown-600">
            <span>Question {step + 1} of {questions.length}</span>
            <span>{progress}% Complete</span>
          </div>
          <div className="h-1.5 bg-cream-200 rounded-pill overflow-hidden">
            <div
              className="h-full bg-gradient-sand rounded-pill transition-all duration-500 ease-in-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question card */}
        <div className="card space-y-6">
          <h2 className="heading-3">{q.question}</h2>
          {q.type === 'multi' && (
            <p className="body-sm text-brown-500">Select all that apply</p>
          )}
          <div className="grid grid-cols-1 gap-3">
            {q.options.map(option => (
              <button
                key={option}
                onClick={() => select(option)}
                aria-pressed={isSelected(option)}
                className={cn(
                  'text-left px-5 py-4 rounded-xl2 border-2 font-inter text-sm transition-all duration-200',
                  isSelected(option)
                    ? 'border-sand-600 bg-sand-400/20 text-brown-900 font-medium'
                    : 'border-cream-200 bg-cream-50 text-brown-800 hover:border-sand-500 hover:bg-cream-100',
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between">
          <button
            onClick={() => setStep(Math.max(0, step - 1))}
            disabled={step === 0}
            className="btn-secondary disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <ArrowLeft size={16} />
            Back
          </button>
          <button
            onClick={next}
            disabled={!canProgress}
            className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {step === questions.length - 1 ? 'Get My Plan' : 'Next'}
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
