import { describe, it, expect } from 'vitest'
import { checkGlucose, checkText, checkQuiz, RED_FLAG_RULES, EMERGENCY, DOCTOR_NOW } from '@/lib/safety/redflags'

const ids = (r: ReturnType<typeof checkText>) => r?.ruleIds ?? []

describe('red-flag rules file', () => {
  it('every rule is marked DRAFT and has a source', () => {
    for (const r of RED_FLAG_RULES) {
      expect(r.status).toBe('DRAFT - needs doctor review')
      expect(r.source?.name.length).toBeGreaterThan(10)
      expect(r.message.length).toBeGreaterThan(10)
    }
  })
  it('pregnancy, Type 1 and under 18 are scope decisions, not clinical claims', () => {
    for (const id of ['pregnancy', 'type_1', 'under_18']) {
      const r = RED_FLAG_RULES.find(x => x.id === id)!
      expect(r.source?.name).toBe("Scope decision: outside QYOUR's target users (newly diagnosed Type 2 adults); route to a doctor")
      expect(r.source?.url).toBeNull()
    }
  })
  it('every clinical rule links to its source', () => {
    for (const r of RED_FLAG_RULES.filter(x => !['pregnancy', 'type_1', 'under_18'].includes(x.id))) {
      expect(r.source?.url).toMatch(/^https:\/\//)
    }
  })
})

describe('glucose thresholds (dashboard)', () => {
  it('very low: below 54 is an emergency', () => {
    const r = checkGlucose([53])
    expect(r?.level).toBe('emergency')
    expect(r?.message).toBe(EMERGENCY)
    expect(r?.ruleIds).toEqual(['glucose_very_low'])
  })
  it('low: below 70 needs a doctor now', () => {
    const r = checkGlucose([69])
    expect(r?.level).toBe('doctor')
    expect(r?.message).toBe(DOCTOR_NOW)
    expect(r?.ruleIds).toEqual(['glucose_low'])
  })
  it('high: 240 and above needs a doctor now', () => {
    expect(checkGlucose([240])?.ruleIds).toEqual(['glucose_high'])
    expect(checkGlucose([239])).toBeNull()
  })
  it('boundaries: 54, 70 and 239 are not flagged', () => {
    expect(checkGlucose([54])?.ruleIds).toEqual(['glucose_low'])
    expect(checkGlucose([70, 120, 239])).toBeNull()
  })
})

describe('text red flags (chat)', () => {
  it.each([
    ['My sugar is 45 and I feel shaky', 'glucose_very_low', 'emergency'],
    ['my glucose reading was 65 this morning', 'glucose_low', 'doctor'],
    ['Blood sugar level 320 after lunch', 'glucose_high', 'doctor'],
    ['I have chest pain since morning', 'chest_pain', 'emergency'],
    ['there is pain in my chest when I climb stairs', 'chest_pain', 'emergency'],
    ['I fainted after lunch today', 'fainting_confusion', 'emergency'],
    ['my father seems confused and sweaty', 'fainting_confusion', 'emergency'],
    ["I'm vomiting and my sugar is 320", 'vomiting_high_sugar', 'emergency'],
    ['I keep throwing up and my sugar is high', 'vomiting_high_sugar', 'emergency'],
    ['I feel breathless when I walk', 'breathlessness', 'emergency'],
    ['shortness of breath at night', 'breathlessness', 'emergency'],
    ["I have a sore on my foot that won't heal", 'foot_wound', 'doctor'],
    ['there is an ulcer under my big toe', 'foot_wound', 'doctor'],
    ["I'm pregnant, can I take QYOUR?", 'pregnancy', 'doctor'],
    ['I have type 1 diabetes, is QYOUR for me?', 'type_1', 'doctor'],
    ["I'm 16 and just diagnosed", 'under_18', 'doctor'],
    ['Is QYOUR safe for my son?', 'under_18', 'doctor'],
  ])('%s → %s', (text, rule, level) => {
    const r = checkText(text)
    expect(ids(r)).toContain(rule)
    expect(r?.level).toBe(level)
    if (level === 'emergency') expect(r?.message).toContain('call 112')
  })

  it.each([
    'Is bajra roti good for diabetes?',
    'How much exercise should I aim for each week?',
    'My fasting sugar is 110, what should I eat?',
    'Are sugar-free biscuits 50 g a good snack?',
    'Is a 45 minute walk enough?',
    'I have type 2 diabetes, what is QYOUR?',
    'I vomited once last week after bad food',
    'Can I eat dal and roti for dinner?',
    "I'm 45 and just diagnosed",
    'My HbA1c is 6.8%',
  ])('safe: %s', text => {
    expect(checkText(text)).toBeNull()
  })
})

describe('quiz red flags', () => {
  const base = { age: '31–45', pregnancy: 'No', diagnosis: 'Type 2 diabetes', hba1c: '6.5–7.5%', medication: 'None', symptoms: ['None of these'], diet: 'Vegetarian', exercise: 'Light (1–2 walks/week)' }
  it.each([
    [{ age: 'Under 18' }, 'under_18', 'doctor'],
    [{ pregnancy: 'Yes' }, 'pregnancy', 'doctor'],
    [{ diagnosis: 'Type 1 diabetes' }, 'type_1', 'doctor'],
    [{ symptoms: ['Chest pain'] }, 'chest_pain', 'emergency'],
    [{ symptoms: ['Fainting or confusion'] }, 'fainting_confusion', 'emergency'],
    [{ symptoms: ['Breathlessness'] }, 'breathlessness', 'emergency'],
    [{ symptoms: ['Vomiting with high blood sugar'] }, 'vomiting_high_sugar', 'emergency'],
    [{ symptoms: ['Slow-healing wounds or foot sores'] }, 'foot_wound', 'doctor'],
  ])('%o → %s', (change, rule, level) => {
    const r = checkQuiz({ ...base, ...change })
    expect(r?.ruleIds).toContain(rule)
    expect(r?.level).toBe(level)
  })
  it('a safe profile has no red flag', () => {
    expect(checkQuiz(base)).toBeNull()
  })
})
