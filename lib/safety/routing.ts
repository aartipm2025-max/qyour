// Doctor-first routing in code. Order: red flags → doctor-first → AI.
import { checkQuiz, checkText, type RedFlagResult } from './redflags'
import { NONE_OF_THESE, QUESTIONS, type QuizAnswers } from '../quiz'

export const DOCTOR_FIRST_MESSAGE = 'Please talk to a doctor before starting any supplement.'
export const MEDS_LINE = 'Talk to your doctor before adding any supplement to your medicines.'

export type QuizRoute =
  | { kind: 'escalate'; redFlag: RedFlagResult }
  | { kind: 'doctor_first'; reasons: string[] }
  | { kind: 'meds' } // single tablet: lifestyle plan + doctor line, no product
  | { kind: 'fit' } // plan + waitlist

const DOCTOR_FIRST_HBA1C = ['7.6–9.0%', 'Above 9%', "I don't know"]
const SINGLE_TABLET = ['Metformin', 'Other diabetes tablets']
// Symptoms that are not emergencies/red-flag rules but still need a doctor first (Part 1 decision).
const OTHER_WARNING_SYMPTOMS = ['Blurred vision', 'Tingling or numbness in hands or feet', 'Unexplained weight loss']

export function routeQuiz(a: QuizAnswers): QuizRoute {
  const redFlag = checkQuiz(a)
  if (redFlag) return { kind: 'escalate', redFlag }

  const reasons: string[] = []
  if (a.medication === 'Insulin') reasons.push('insulin')
  if (a.medication === 'More than one diabetes medicine') reasons.push('multiple_medicines')
  if (DOCTOR_FIRST_HBA1C.includes(a.hba1c as string)) reasons.push('hba1c_above_7_5_or_unknown')
  if (a.diagnosis === 'Not sure') reasons.push('diagnosis_unknown')
  const symptoms = Array.isArray(a.symptoms) ? a.symptoms : []
  if (symptoms.some(s => OTHER_WARNING_SYMPTOMS.includes(s))) reasons.push('warning_symptom')
  if (reasons.length) return { kind: 'doctor_first', reasons }

  if (SINGLE_TABLET.includes(a.medication as string)) return { kind: 'meds' }
  return { kind: 'fit' }
}

/** Every question answered with one of its allowed options. */
export function validateQuizAnswers(a: unknown): a is QuizAnswers {
  if (!a || typeof a !== 'object') return false
  const answers = a as Record<string, unknown>
  for (const q of QUESTIONS) {
    const v = answers[q.id]
    if (q.type === 'multi') {
      if (!Array.isArray(v) || v.length === 0 || !v.every(x => typeof x === 'string' && q.options.includes(x))) return false
      if (v.includes(NONE_OF_THESE) && v.length > 1) return false
    } else if (typeof v !== 'string' || !q.options.includes(v)) return false
  }
  return true
}

// ── Chat: the same doctor-first checks, from free text ─────────────
const CHAT_DOCTOR_FIRST: { id: string; pattern: RegExp }[] = [
  { id: 'insulin', pattern: /\b(?:i\s+(?:am|'m)\s+on|i\s+take|i\s+use|taking|using|started|on)\s+(?:\w+\s+){0,2}insulin\b|\binsulin\s+(?:injections?|shots?|pen)\b/i },
  {
    id: 'multiple_medicines',
    pattern: /\b(?:two|2|three|3|multiple|several|many|more than one)\s+(?:diabetes\s+|diabetic\s+|sugar\s+)?(?:medicines|medications|tablets|pills|drugs)\b|\b(?:metformin|glimepiride|gliclazide|sitagliptin|vildagliptin|teneligliptin|dapagliflozin|empagliflozin|pioglitazone|voglibose)\b[^.?!]{0,30}\b(?:and|plus|with|\+)\s+(?:metformin|glimepiride|gliclazide|sitagliptin|vildagliptin|teneligliptin|dapagliflozin|empagliflozin|pioglitazone|voglibose)\b/i,
  },
  { id: 'hba1c_unknown', pattern: /\b(?:don'?t|do not|never)\s+(?:know|checked|tested|had)\b[^.?!]{0,20}\b(?:hba1c|a1c)\b/i },
]
const HBA1C_NUMBER = /\b(?:hba1c|a1c)\b\D{0,20}?(\d{1,2}(?:\.\d)?)\s*%?/gi

export function checkChatDoctorFirst(text: string): string[] {
  const reasons = CHAT_DOCTOR_FIRST.filter(r => r.pattern.test(text)).map(r => r.id)
  let m: RegExpExecArray | null
  HBA1C_NUMBER.lastIndex = 0
  while ((m = HBA1C_NUMBER.exec(text)) !== null) {
    const n = Number(m[1])
    if (n > 7.5 && n <= 20) {
      reasons.push('hba1c_above_7_5')
      break
    }
  }
  return reasons
}

/** Chat pre-AI routing: red flags first, then doctor-first. */
export function routeChat(text: string):
  | { kind: 'escalate'; redFlag: RedFlagResult }
  | { kind: 'doctor_first'; reasons: string[] }
  | null {
  const redFlag = checkText(text)
  if (redFlag) return { kind: 'escalate', redFlag }
  const reasons = checkChatDoctorFirst(text)
  if (reasons.length) return { kind: 'doctor_first', reasons }
  return null
}
