// Red-flag checks. These run in code BEFORE any AI call (quiz, chat, dashboard insight).
// Every rule is "DRAFT - needs doctor review". Rules and sources are in redflags.json.
import data from './redflags.json'

export type RedFlagLevel = 'emergency' | 'doctor'

type RuleMatch = {
  glucoseBelow?: number
  glucoseAtOrAbove?: number
  text?: string
  textAll?: string[]
  textNumberBelow?: number
  textNumberAtOrAbove?: number
  quizSymptom?: string
  quizAnswer?: { field: string; equals: string }
}

export type RedFlagRule = {
  id: string
  title: string
  level: RedFlagLevel
  match: RuleMatch
  message: string
  source: { name: string; url: string | null } | null
  todo?: string
  note?: string
  status: string
}

export const RED_FLAG_RULES = data.rules as RedFlagRule[]

export type RedFlagResult = {
  level: RedFlagLevel
  message: string
  reasons: string[]
  ruleIds: string[]
}

export const DOCTOR_NOW = 'Please contact your doctor now.'
export const EMERGENCY = 'Please contact your doctor now. If this is an emergency, call 112.'

function summarise(rules: RedFlagRule[]): RedFlagResult | null {
  if (rules.length === 0) return null
  const emergency = rules.some(r => r.level === 'emergency')
  return {
    level: emergency ? 'emergency' : 'doctor',
    message: emergency ? EMERGENCY : DOCTOR_NOW,
    reasons: rules.map(r => r.message),
    ruleIds: rules.map(r => r.id),
  }
}

/** Glucose readings in mg/dL (dashboard). */
export function checkGlucose(values: number[]): RedFlagResult | null {
  const hits = RED_FLAG_RULES.filter(r => {
    const m = r.match
    if (m.glucoseBelow === undefined && m.glucoseAtOrAbove === undefined) return false
    return values.some(v =>
      (m.glucoseBelow !== undefined && v < m.glucoseBelow) ||
      (m.glucoseAtOrAbove !== undefined && v >= m.glucoseAtOrAbove),
    )
  })
  return summarise(dedupeLow(hits))
}

/** Free text (chat). */
export function checkText(text: string): RedFlagResult | null {
  const hits = RED_FLAG_RULES.filter(r => {
    const m = r.match
    if (m.textNumberBelow !== undefined || m.textNumberAtOrAbove !== undefined) {
      if (!m.text) return false
      const re = new RegExp(m.text, 'gi')
      let found: RegExpExecArray | null
      while ((found = re.exec(text)) !== null) {
        const n = Number(found[1])
        if (m.textNumberBelow !== undefined && n < m.textNumberBelow) return true
        if (m.textNumberAtOrAbove !== undefined && n >= m.textNumberAtOrAbove) return true
      }
      return false
    }
    if (m.textAll) return m.textAll.every(p => new RegExp(p, 'i').test(text))
    if (m.text) return new RegExp(m.text, 'i').test(text)
    return false
  })
  return summarise(dedupeLow(hits))
}

/** Quiz answers. */
export function checkQuiz(answers: Record<string, string | string[]>): RedFlagResult | null {
  const symptoms = Array.isArray(answers.symptoms) ? answers.symptoms : []
  const hits = RED_FLAG_RULES.filter(r => {
    const m = r.match
    if (m.quizSymptom && symptoms.includes(m.quizSymptom)) return true
    if (m.quizAnswer && answers[m.quizAnswer.field] === m.quizAnswer.equals) return true
    return false
  })
  return summarise(hits)
}

// If "very low" fired, the plain "low" rule is redundant.
function dedupeLow(rules: RedFlagRule[]): RedFlagRule[] {
  return rules.some(r => r.id === 'glucose_very_low') ? rules.filter(r => r.id !== 'glucose_low') : rules
}

// Thresholds for the dashboard display (same numbers as the rules).
const rule = (id: string) => RED_FLAG_RULES.find(r => r.id === id)!.match
export const GLUCOSE_LOW = rule('glucose_low').glucoseBelow! // 70 — DRAFT - needs doctor review
export const GLUCOSE_HIGH = rule('glucose_high').glucoseAtOrAbove! // 240 — DRAFT - needs doctor review
