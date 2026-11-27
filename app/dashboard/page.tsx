'use client'

import { useState, useEffect } from 'react'
import { TrendingDown, Plus, Activity, Target } from 'lucide-react'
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

  const getStatusColor = (value: number) => {
    if (value < 100) return 'text-sage-600'
    if (value < 126) return 'text-sand-600'
    return 'text-terracotta-500'
  }

  const getBarWidth = (value: number) => Math.min((value / 250) * 100, 100)

  return (
    <div className="min-h-screen bg-white pt-24 pb-16 px-4">
      <div className="container-content max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <h1 className="heading-2">Your Health Dashboard</h1>
            <p className="body-base text-brown-600 mt-1">Log and view your glucose readings (demo)</p>
          </div>
          <button onClick={() => setShowAdd(!showAdd)} className="btn-primary">
            <Plus size={16} /> Log Reading
          </button>
        </div>

        {/* Add entry panel */}
        {showAdd && (
          <div className="card animate-fade-up space-y-4">
            <h3 className="heading-4">Log Today's Readings</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-inter text-sm font-medium text-brown-800 block mb-2">Fasting Glucose (mg/dL) *</label>
                <input
                  value={fasting}
                  onChange={e => setFasting(e.target.value)}
                  type="number"
                  placeholder="e.g. 145"
                  className="input-base"
                />
              </div>
              <div>
                <label className="font-inter text-sm font-medium text-brown-800 block mb-2">Post-Meal Glucose (mg/dL)</label>
                <input
                  value={postMeal}
                  onChange={e => setPostMeal(e.target.value)}
                  type="number"
                  placeholder="e.g. 185 (optional)"
                  className="input-base"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={addEntry} disabled={!fasting} className="btn-primary disabled:opacity-40">Save Reading</button>
              <button onClick={() => setShowAdd(false)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        )}

        <p role="note" className="font-inter text-sm font-medium text-brown-900 border border-gray-200 rounded-xl2 px-4 py-3">
          Sample readings, not real patient data. Readings you add are not stored.
        </p>

        {/* Flagged reading: contextual doctor step (the only booking link on the dashboard) */}
        {flagged.length > 0 && (
          <div role="alert" className="card border-2 border-black space-y-4 p-5 md:p-8">
            <p className="font-inter text-base font-semibold text-brown-900">
              {flagged.length === 1 ? 'One reading needs' : `${flagged.length} readings need`} a doctor&apos;s attention
              (any reading below {GLUCOSE_LOW} mg/dL, or at or above {GLUCOSE_HIGH} mg/dL).
            </p>
            <p className="body-base font-semibold text-brown-900">{flagResult?.message}</p>
            <ul className="list-disc pl-5 space-y-1 body-sm text-brown-700">
              {flagResult?.reasons.map(r => <li key={r}>{r}</li>)}
            </ul>
            {flagResult?.level === 'emergency' && (
              <a href="tel:112" className="btn-dark w-full sm:w-auto justify-center">Call 112</a>
            )}
            <Link href="/doctor-booking" className="btn-dark w-full sm:w-auto justify-center">
              Book a doctor consultation
            </Link>
          </div>
        )}

        {/* Key metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              label: 'Latest Fasting',
              value: `${latest?.fasting}`,
              unit: 'mg/dL',
              icon: Activity,
              color: getStatusColor(latest?.fasting || 0),
              sub: trend < 0 ? `↓ ${Math.abs(trend)} from last` : trend > 0 ? `↑ ${trend} from last` : 'No change',
              subColor: trend < 0 ? 'text-sage-600' : 'text-terracotta-500',
            },
            {
              label: 'Latest Post-Meal',
              value: `${latest?.postMeal || '—'}`,
              unit: latest?.postMeal ? 'mg/dL' : '',
              icon: TrendingDown,
              color: latest?.postMeal ? getStatusColor(latest.postMeal) : 'text-brown-400',
              sub: 'Target: <180',
              subColor: 'text-brown-500',
            },
            {
              label: 'Total Change',
              value: totalDrop > 0 ? `−${totalDrop}` : `${totalDrop}`,
              unit: 'mg/dL',
              icon: Target,
              color: 'text-brown-900',
              sub: `Over ${entries.length} readings`,
              subColor: 'text-brown-500',
            },
          ].map(m => (
            <div key={m.label} className="card space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-inter text-xs font-semibold tracking-widest uppercase text-taupe-600">{m.label}</p>
                <m.icon size={16} className={m.color} />
              </div>
              <p className={cn('font-playfair text-3xl font-medium', m.color)}>
                {m.value} <span className="text-base font-inter font-normal">{m.unit}</span>
              </p>
              <p className={cn('font-inter text-xs', m.subColor)}>{m.sub}</p>
            </div>
          ))}
        </div>

        {/* Progress chart (CSS bars) */}
        <div className="card space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="heading-3">Glucose Trend</h3>
          </div>
          <div className="space-y-3">
            {entries.map((entry, i) => (
              <div key={i} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-inter text-xs text-brown-600 w-24">{entry.date}</span>
                  <span className={cn('font-inter text-sm font-semibold', getStatusColor(entry.fasting))}>
                    {entry.fasting} mg/dL{isFlagged(entry) && ' · flagged'}
                  </span>
                </div>
                <div className="h-2 bg-cream-200 rounded-pill overflow-hidden">
                  <div
                    className={cn('h-full rounded-pill transition-all duration-700',
                      entry.fasting < 100 ? 'bg-sage-600' : entry.fasting < 126 ? 'bg-sand-600' : 'bg-terracotta-500'
                    )}
                    style={{ width: `${getBarWidth(entry.fasting)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-4 flex-wrap">
            {[
              { label: 'Normal (<100)', color: 'bg-sage-600' },
              { label: 'Pre-diabetic (100–125)', color: 'bg-sand-600' },
              { label: 'Diabetic (126+)', color: 'bg-terracotta-500' },
            ].map(item => (
              <span key={item.label} className="flex items-center gap-1.5 font-inter text-xs text-brown-600">
                <span className={cn('w-2.5 h-2.5 rounded-full', item.color)} />{item.label}
              </span>
            ))}
          </div>
        </div>

        {/* AI Insight */}
        <div className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="heading-3">AI Health Insight</h3>
            <button onClick={getInsight} disabled={loadingInsight} className="btn-secondary py-2 px-5 text-xs disabled:opacity-40">
              {loadingInsight ? (
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 border-2 border-black/40 border-t-sand-600 rounded-full animate-spin" />
                  Analysing...
                </span>
              ) : 'Get AI Analysis'}
            </button>
          </div>
          {insight?.kind === 'insight' && (
            <div className="space-y-3">
              <div className="bg-cream-50 border-l-4 border-black rounded-r-xl2 p-5">
                <p className="font-inter text-sm text-brown-800 leading-relaxed">{insight.insight}</p>
              </div>
              <p role="note" className="body-sm text-brown-700">{insight.disclaimer}</p>
            </div>
          )}
          {insight?.kind === 'escalate' && (
            <div role="alert" className="border-2 border-black rounded-xl2 p-5 space-y-2">
              <p className="font-inter text-sm font-semibold text-brown-900">{insight.message}</p>
              <p className="body-sm text-brown-700">No AI summary is shown for readings that need a doctor.</p>
            </div>
          )}
          {insight?.kind === 'error' && (
            <div role="alert" className="space-y-3">
              <p className="body-sm text-brown-700">{insight.message}</p>
              <button onClick={getInsight} className="btn-secondary py-2 px-5 text-xs">Try again</button>
            </div>
          )}
          {!insight && (
            <p className="body-sm text-brown-500 italic">
              Click &quot;Get AI Analysis&quot; for a short, neutral summary of your readings. {AI_DISCLAIMER}
            </p>
          )}
        </div>

      </div>
    </div>
  )
}
