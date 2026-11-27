import { NextRequest, NextResponse } from 'next/server'
import { completeJSON, AIUnavailableError } from '@/lib/ai/groq'
import { InsightRequestSchema, InsightSchema } from '@/lib/ai/schemas'
import { INSIGHT_SYSTEM, insightUser } from '@/lib/ai/prompts'
import { AI_ERROR_MESSAGE, type InsightResponse } from '@/lib/ai/types'
import { checkGlucose } from '@/lib/safety/redflags'
import { checkClaims } from '@/lib/safety/claims'
import { logSafety } from '@/lib/safety/log'
import { AI_DISCLAIMER } from '@/lib/safety/disclaimer'

export const maxDuration = 60

const FALLBACK = "We can't show an AI summary for these readings. Please share them with your doctor."

const json = (body: InsightResponse, status = 200) => NextResponse.json(body, { status })

export async function POST(req: NextRequest) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    body = null
  }
  const parsed = InsightRequestSchema.safeParse(body)
  if (!parsed.success) return json({ kind: 'error', message: 'Please log at least one valid reading (20–600 mg/dL).' }, 400)
  const entries = parsed.data.entries

  // 1. Glucose red flags, in code, before any AI call.
  const values = entries.flatMap(e => (e.postMeal !== undefined ? [e.fasting, e.postMeal] : [e.fasting]))
  const redFlag = checkGlucose(values)
  if (redFlag) {
    logSafety('red_flag', 'insight', redFlag.ruleIds)
    return json({ kind: 'escalate', level: redFlag.level, message: redFlag.message, reasons: redFlag.reasons })
  }

  // 2. AI describes the trend only.
  try {
    const out = await completeJSON(InsightSchema, [
      { role: 'system', content: INSIGHT_SYSTEM },
      { role: 'user', content: insightUser(entries) },
    ])
    // 3. Claim filter.
    const claims = checkClaims(out.insight)
    if (!claims.ok) {
      logSafety('claim_blocked', 'insight', claims.ruleIds)
      return json({ kind: 'insight', insight: FALLBACK, fallback: true, disclaimer: AI_DISCLAIMER })
    }
    return json({ kind: 'insight', insight: out.insight, fallback: false, disclaimer: AI_DISCLAIMER })
  } catch (e) {
    if (!(e instanceof AIUnavailableError)) console.error('insight route error')
    logSafety('ai_error', 'insight')
    return json({ kind: 'error', message: AI_ERROR_MESSAGE }, 503)
  }
}
