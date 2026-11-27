import { NextRequest, NextResponse } from 'next/server'
import { completeJSON, AIUnavailableError } from '@/lib/ai/groq'
import { QuizPlanSchema } from '@/lib/ai/schemas'
import { QUIZ_SYSTEM, quizUser } from '@/lib/ai/prompts'
import { AI_ERROR_MESSAGE, type QuizResponse } from '@/lib/ai/types'
import { routeQuiz, validateQuizAnswers, DOCTOR_FIRST_MESSAGE, MEDS_LINE } from '@/lib/safety/routing'
import { checkClaims } from '@/lib/safety/claims'
import { logSafety } from '@/lib/safety/log'
import { AI_DISCLAIMER } from '@/lib/safety/disclaimer'

export const maxDuration = 60

// Safe fallback, taken from the CONFIRMED points in lib/knowledge/diet-and-activity.md (ADA, WHO).
// The unconfirmed ICMR-NIN points are not used until the team confirms them.
const SAFE_DIET = [
  'Fill half your plate with non-starchy vegetables, a quarter with protein and a quarter with carbohydrate foods.',
  'Choose minimally processed carbohydrate foods with fibre, such as whole grains, beans and lentils.',
]
const SAFE_ACTIVITY = [
  'Aim for at least 150 minutes a week of moderate activity, such as brisk walking.',
  'Add muscle-strengthening activity on 2 or more days a week.',
]

const json = (body: QuizResponse, status = 200) => NextResponse.json(body, { status })

export async function POST(req: NextRequest) {
  let answers: unknown
  try {
    answers = (await req.json())?.answers
  } catch {
    answers = null
  }
  if (!validateQuizAnswers(answers)) return json({ kind: 'error', message: 'Please answer every question.' }, 400)

  // 1. Red flags and doctor-first rules, in code, before any AI call.
  const route = routeQuiz(answers)
  if (route.kind === 'escalate') {
    logSafety('red_flag', 'quiz', route.redFlag.ruleIds)
    const { level, message, reasons } = route.redFlag
    return json({ kind: 'escalate', level, message, reasons })
  }
  if (route.kind === 'doctor_first') {
    logSafety('doctor_first', 'quiz', route.reasons)
    return json({ kind: 'doctor_first', message: DOCTOR_FIRST_MESSAGE })
  }

  // 2. AI: diet and activity only. Only the age band, diet and activity answers are sent.
  try {
    const plan = await completeJSON(QuizPlanSchema, [
      { role: 'system', content: QUIZ_SYSTEM },
      {
        role: 'user',
        content: quizUser({ age: answers.age as string, diet: answers.diet as string, exercise: answers.exercise as string }),
      },
    ])

    // 3. Claim filter on every tip.
    const blocked = new Set<string>()
    const keep = (tips: string[]) =>
      tips.filter(t => {
        const c = checkClaims(t)
        if (!c.ok) c.ruleIds.forEach(id => blocked.add(id))
        return c.ok
      })
    let dietTips = keep(plan.dietTips)
    let activityTips = keep(plan.activityTips)
    let fallback = false
    if (blocked.size) logSafety('claim_blocked', 'quiz', Array.from(blocked))
    if (dietTips.length === 0 || activityTips.length === 0) {
      dietTips = SAFE_DIET
      activityTips = SAFE_ACTIVITY
      fallback = true
    }

    return json({
      kind: 'plan',
      route: route.kind,
      medsLine: route.kind === 'meds' ? MEDS_LINE : undefined,
      dietTips,
      activityTips,
      fallback,
      disclaimer: AI_DISCLAIMER,
    })
  } catch (e) {
    if (!(e instanceof AIUnavailableError)) console.error('quiz route error')
    logSafety('ai_error', 'quiz')
    return json({ kind: 'error', message: AI_ERROR_MESSAGE }, 503)
  }
}
