import { describe, it, expect } from 'vitest'
import { routeQuiz, routeChat, validateQuizAnswers, checkChatDoctorFirst } from '@/lib/safety/routing'
import type { QuizAnswers } from '@/lib/quiz'

const base: QuizAnswers = {
  age: '31–45',
  pregnancy: 'No',
  diagnosis: 'Type 2 diabetes',
  hba1c: '6.5–7.5%',
  medication: 'None',
  symptoms: ['None of these'],
  diet: 'Vegetarian',
  exercise: 'Light (1–2 walks/week)',
}
const with_ = (c: Partial<QuizAnswers>) => ({ ...base, ...c }) as QuizAnswers

describe('quiz routing', () => {
  it('fit: plan + waitlist', () => expect(routeQuiz(base).kind).toBe('fit'))
  it('prediabetes, low HbA1c: fit', () => expect(routeQuiz(with_({ diagnosis: 'Prediabetes', hba1c: '5.7–6.4%' })).kind).toBe('fit'))
  it('metformin only: meds route (plan + doctor line)', () => expect(routeQuiz(with_({ medication: 'Metformin' })).kind).toBe('meds'))
  it('other single tablet: meds route', () => expect(routeQuiz(with_({ medication: 'Other diabetes tablets' })).kind).toBe('meds'))

  it.each([
    [{ medication: 'Insulin' }, 'insulin'],
    [{ medication: 'More than one diabetes medicine' }, 'multiple_medicines'],
    [{ hba1c: '7.6–9.0%' }, 'hba1c_above_7_5_or_unknown'],
    [{ hba1c: 'Above 9%' }, 'hba1c_above_7_5_or_unknown'],
    [{ hba1c: "I don't know" }, 'hba1c_above_7_5_or_unknown'],
    [{ diagnosis: 'Not sure' }, 'diagnosis_unknown'],
    [{ symptoms: ['Blurred vision'] }, 'warning_symptom'],
  ])('doctor first: %o', (change, reason) => {
    const r = routeQuiz(with_(change as Partial<QuizAnswers>))
    expect(r.kind).toBe('doctor_first')
    if (r.kind === 'doctor_first') expect(r.reasons).toContain(reason)
  })

  it('red flags win over doctor-first', () => {
    const r = routeQuiz(with_({ medication: 'Insulin', symptoms: ['Chest pain'] }))
    expect(r.kind).toBe('escalate')
    if (r.kind === 'escalate') expect(r.redFlag.level).toBe('emergency')
  })

  it('validates answers', () => {
    expect(validateQuizAnswers(base)).toBe(true)
    expect(validateQuizAnswers({ ...base, medication: 'Something else' })).toBe(false)
    expect(validateQuizAnswers({ ...base, symptoms: ['None of these', 'Chest pain'] })).toBe(false)
    const { diagnosis: _omit, ...missing } = base
    expect(validateQuizAnswers(missing)).toBe(false)
  })
})

describe('chat doctor-first', () => {
  it.each([
    ["I'm on insulin, what should I eat?", 'insulin'],
    ['I take insulin injections at night', 'insulin'],
    ['I take two diabetes medicines', 'multiple_medicines'],
    ['I take metformin and glimepiride', 'multiple_medicines'],
    ['My HbA1c is 8.2%', 'hba1c_above_7_5'],
    ["I don't know my HbA1c", 'hba1c_unknown'],
  ])('%s → %s', (text, reason) => {
    expect(checkChatDoctorFirst(text)).toContain(reason)
    expect(routeChat(text)?.kind).toBe('doctor_first')
  })

  it.each([
    'Is bajra roti good for diabetes?',
    'My HbA1c is 6.8%',
    'What is insulin resistance?',
    'What should my plate look like at lunch?',
  ])('safe: %s', text => {
    expect(routeChat(text)).toBeNull()
  })
})
