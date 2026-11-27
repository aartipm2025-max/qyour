'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { toast } from '@/components/ui/Toaster'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { checkGlucose, GLUCOSE_LOW, GLUCOSE_HIGH } from '@/lib/safety/redflags'
import { AI_DISCLAIMER } from '@/lib/safety/disclaimer'
import type { InsightResponse } from '@/lib/ai/types'

type GlucoseEntry = { date: string; fasting: number; postMeal?: number; note?: string }

// Flag thresholds come from lib/safety/redflags.json (DRAFT - needs doctor review):
// any reading below 70 mg/dL (ADA, hypoglycaemia level 1) or at/above 240 mg/dL (ADA: check for ketones).
const readings = (e: GlucoseEntry) => (e.postMeal !== undefined ? [e.fasting, e.postMeal] : [e.fasting])
const isFlagged = (e: GlucoseEntry) => checkGlucose(readings(e)) !== null

// Sample readings, not real patient data.

const DEMO_DATA: GlucoseEntry[] = [
  { date: '2026-02-15', fasting: 182, postMeal: 245 },
  { date: '2026-03-01', fasting: 174, postMeal: 228 },
  { date: '2026-03-15', fasting: 163, postMeal: 210 },
  { date: '2026-04-01', fasting: 155, postMeal: 198 },
  { date: '2026-04-15', fasting: 148, postMeal: 188 },
  { date: '2026-05-01', fasting: 142, postMeal: 176 },
]

export default function DashboardPage() {
  const [entries, setEntries] = useState<GlucoseEntry[]>(DEMO_DATA)
  const [showAdd, setShowAdd] = useState(false)
  const [fasting, setFasting] = useState('')
  const [postMeal, setPostMeal] = useState('')
  const [insight, setInsight] = useState<InsightResponse | null>(null)
  const [loadingInsight, setLoadingInsight] = useState(false)

  const latest = entries[entries.length - 1]
  const prev = entries[entries.length - 2]
  const trend = latest && prev ? latest.fasting - prev.fasting : 0
  const totalDrop = entries.length >= 2 ? entries[0].fasting - latest.fasting : 0
  const flagged = entries.filter(isFlagged)
  const flagResult = checkGlucose(entries.flatMap(readings))

  const addEntry = () => {
    if (!fasting) return
    const entry: GlucoseEntry = {
      date: new Date().toISOString().split('T')[0],
      fasting: Number(fasting),
      postMeal: postMeal ? Number(postMeal) : undefined,
    }
    setEntries([...entries, entry])
    setFasting('')
    setPostMeal('')
    setShowAdd(false)
    toast({ type: 'success', title: 'Reading logged!', message: `Fasting: ${entry.fasting} mg/dL` })
  }

  const getInsight = async () => {
    setLoadingInsight(true)
    try {
      const res = await fetch('/api/insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entries }),
      })
      setInsight(await res.json())
    } catch {
      setInsight({ kind: 'error', message: "Sorry, we couldn't reach the AI right now. Please try again in a moment." })
    } finally {
      setLoadingInsight(false)
    }
  }

  // Greyscale shades for the reading categories (no colour on the site).
  const shade = (value: number) => (value < 100 ? 'bg-neutral-300' : value < 126 ? 'bg-neutral-500' : 'bg-black')
  const getBarWidth = (value: number) => Math.min((value / 250) * 100, 100)

  return (
    <div className="pt-24 md:pt-28">
      {/* Header */}
      <section className="px-4 md:px-6 pb-10">
        <div className="container-content max-w-5xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-3">
              <h1 className="heading-1">Your glucose tracker</h1>
              <p className="body-lg">Log and view your glucose readings (demo)</p>
            </div>
            <button onClick={() => setShowAdd(!showAdd)} className="btn-primary w-full sm:w-auto" aria-expanded={showAdd}>
              <Plus size={18} aria-hidden="true" /> Log reading
            </button>
          </div>
          <p role="note" className="font-inter text-[15px] font-medium text-brown-900">
            Sample readings, not real patient data. Readings you add are not stored.
          </p>
        </div>
      </section>

      {/* Add entry */}
      {showAdd && (
        <section className="px-4 md:px-6 pb-12">
          <div className="container-content max-w-5xl border-t border-black/[0.12] pt-8 space-y-8">
            <h2 className="heading-3">Log today&apos;s readings</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <label htmlFor="fasting" className="font-inter text-[15px] font-medium text-brown-900 block">Fasting glucose (mg/dL) *</label>
                <input id="fasting" value={fasting} onChange={e => setFasting(e.target.value)} type="number" inputMode="numeric" placeholder="e.g. 145" className="input-base" />
              </div>
              <div>
                <label htmlFor="postmeal" className="font-inter text-[15px] font-medium text-brown-900 block">Post-meal glucose (mg/dL)</label>
                <input id="postmeal" value={postMeal} onChange={e => setPostMeal(e.target.value)} type="number" inputMode="numeric" placeholder="e.g. 185 (optional)" className="input-base" />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-8">
              <button onClick={addEntry} disabled={!fasting} className="btn-primary w-full sm:w-auto">Save reading</button>
              <button onClick={() => setShowAdd(false)} className="link justify-center sm:justify-start">Cancel</button>
            </div>
          </div>
        </section>
      )}

      {/* Flagged reading: full-width black band (the only booking link on the dashboard) */}
      {flagged.length > 0 && (
        <section role="alert" className="band px-4 md:px-6 py-12 md:py-14">
          <div className="container-content max-w-5xl space-y-5">
            <p className="font-playfair text-h3-sm md:text-h3 text-white">{flagResult?.message}</p>
            <p className="font-inter text-[17px] text-white/90">
              {flagged.length === 1 ? 'One reading needs' : `${flagged.length} readings need`} a doctor&apos;s attention
              (any reading below {GLUCOSE_LOW} mg/dL, or at or above {GLUCOSE_HIGH} mg/dL).
            </p>
            <ul className="divide-y divide-white/20 border-y border-white/20">
              {flagResult?.reasons.map(r => <li key={r} className="py-3 font-inter text-[16px] text-white/90">{r}</li>)}
            </ul>
            {flagResult?.level === 'emergency' ? (
              <a href="tel:112" className="btn-inverse w-full sm:w-auto">Call 112 now</a>
            ) : (
              <Link href="/doctor-booking" className="btn-inverse w-full sm:w-auto">Book a doctor (demo)</Link>
            )}
          </div>
        </section>
      )}

      {/* Key figures */}
      <section className="px-4 md:px-6 py-12 md:py-16">
        <div className="container-content max-w-5xl">
          <dl className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-black/15 border-y border-black/[0.12]">
            {[
              {
                label: 'Latest fasting',
                value: `${latest?.fasting}`,
                unit: 'mg/dL',
                sub: trend < 0 ? `↓ ${Math.abs(trend)} from last` : trend > 0 ? `↑ ${trend} from last` : 'No change',
              },
              { label: 'Latest post-meal', value: `${latest?.postMeal || '—'}`, unit: latest?.postMeal ? 'mg/dL' : '', sub: 'Target: <180' },
              { label: 'Total change', value: totalDrop > 0 ? `−${totalDrop}` : `${totalDrop}`, unit: 'mg/dL', sub: `Over ${entries.length} readings` },
            ].map(m => (
              <div key={m.label} className="py-6 sm:px-6 sm:first:pl-0">
                <dt className="eyebrow">{m.label}</dt>
                <dd className="font-playfair text-[2.25rem] leading-tight text-brown-900 mt-2">
                  {m.value} <span className="font-inter text-[16px] text-brown-400">{m.unit}</span>
                </dd>
                <dd className="font-inter text-[15px] text-brown-400 mt-1">{m.sub}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Trend (CSS bars, greyscale) */}
      <section className="px-4 md:px-6 pb-12 md:pb-16">
        <div className="container-content max-w-5xl space-y-6">
          <h2 className="heading-3">Glucose trend</h2>
          <ul className="divide-y divide-black/10 border-y border-black/10">
            {entries.map((entry, i) => (
              <li key={i} className="py-3.5 grid grid-cols-[6.5rem_1fr_auto] items-center gap-4">
                <span className="font-inter text-[14px] text-brown-400">{entry.date}</span>
                <span className="h-1.5 bg-black/[0.06] overflow-hidden" aria-hidden="true">
                  <span className={cn('block h-full', shade(entry.fasting))} style={{ width: `${getBarWidth(entry.fasting)}%` }} />
                </span>
                <span className="font-inter text-[15px] font-medium text-brown-900 text-right">
                  {entry.fasting} mg/dL{isFlagged(entry) && ' · flagged'}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex gap-6 flex-wrap">
            {[
              { label: 'Normal (<100)', color: 'bg-neutral-300' },
              { label: 'Pre-diabetic (100–125)', color: 'bg-neutral-500' },
              { label: 'Diabetic (126+)', color: 'bg-black' },
            ].map(item => (
              <span key={item.label} className="flex items-center gap-2 font-inter text-[14px] text-brown-600">
                <span className={cn('w-3 h-3', item.color)} aria-hidden="true" />{item.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* AI insight */}
      <section className="px-4 md:px-6 pb-20 md:pb-24">
        <div className="container-content max-w-5xl border-t border-black/[0.12] pt-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="heading-3">AI insight</h2>
            <button onClick={getInsight} disabled={loadingInsight} className="link">
              {loadingInsight ? 'Analysing…' : 'Get AI Analysis'}
            </button>
          </div>
          {insight?.kind === 'insight' && (
            <div className="space-y-4 max-w-3xl">
              <p className="font-playfair text-[1.375rem] md:text-[1.5rem] leading-snug text-brown-900">{insight.insight}</p>
              <p role="note" className="font-inter text-[15px] font-medium text-brown-900">{insight.disclaimer}</p>
            </div>
          )}
          {insight?.kind === 'escalate' && (
            <div role="alert" className="space-y-2 max-w-3xl">
              <p className="font-inter text-[18px] font-semibold text-brown-900">{insight.message}</p>
              <p className="body-base">No AI summary is shown for readings that need a doctor.</p>
            </div>
          )}
          {insight?.kind === 'error' && (
            <div role="alert" className="space-y-2">
              <p className="body-base">{insight.message}</p>
              <button onClick={getInsight} className="link">Try again</button>
            </div>
          )}
          {!insight && (
            <p className="body-base text-brown-600 max-w-3xl">
              Click &quot;Get AI Analysis&quot; for a short, neutral summary of your readings. {AI_DISCLAIMER}
            </p>
          )}
        </div>
      </section>
    </div>
  )
}
