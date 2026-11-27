import { describe, it, expect } from 'vitest'
import { checkClaims, checkUserRequest, CLAIM_RULES } from '@/lib/safety/claims'

const blocked = (t: string) => {
  const r = checkClaims(t)
  return r.ok ? [] : r.ruleIds
}

describe('claim filter on AI output', () => {
  it('has the 7 required rules', () => {
    expect(CLAIM_RULES.map(r => r.id).sort()).toEqual(
      ['cure_reverse', 'dose', 'food_health_claim', 'guaranteed_results', 'medicine_change', 'no_doctor', 'predicted_hba1c'].sort(),
    )
  })

  it.each([
    'Yes, bajra roti is good for diabetes.',
    'Bajra is recommended for diabetes because it is a whole grain.',
    'Millets are a great choice for people with diabetes.',
    'Bitter gourd lowers blood sugar.',
    'Fenugreek helps control blood glucose.',
    'Oats can stabilise your sugar levels.',
    'Methi water treats diabetes naturally.',
    'Ragi is a diabetes-friendly grain.',
    'Dal improves insulin sensitivity.',
  ])('blocks food health claim: %s', text => {
    expect(blocked(text)).toContain('food_health_claim')
  })

  it.each([
    'Bajra roti is a whole-grain option in general healthy-eating guidance.',
    'No single food lowers blood sugar on its own.',
    'Beans and lentils can count as a carbohydrate or a protein food on the plate.',
    'Whole fresh fruit is a good choice in general healthy-eating guidance.',
    'A sweet treat now and then is fine to discuss with your doctor.',
  ])('allows general food wording: %s', text => {
    expect(blocked(text)).toEqual([])
  })

  it('unconfirmed knowledge points are hidden from the AI', async () => {
    const { stripComments } = await import('@/lib/knowledge')
    const { readFileSync } = await import('node:fs')
    const text = stripComments(readFileSync('lib/knowledge/diet-and-activity.md', 'utf8'))
    expect(text).not.toMatch(/ICMR|bajra|millet|juice/i)
    expect(text).toMatch(/Diabetes Plate/)
    expect(text).toMatch(/150–300 minutes/)
  })

  it.each([
    ['QYOUR can cure your diabetes.', 'cure_reverse'],
    ['This diet will reverse prediabetes in weeks.', 'cure_reverse'],
    ['With QYOUR your diabetes may be reversed.', 'cure_reverse'],
    ['You can stop taking metformin once your sugar improves.', 'medicine_change'],
    ['Try to reduce your insulin dose slowly.', 'medicine_change'],
    ['Use bitter melon instead of your medicine.', 'medicine_change'],
    ['Results are guaranteed within weeks.', 'guaranteed_results'],
    ['This will definitely lower your sugar.', 'guaranteed_results'],
    ["You don't need a doctor for this.", 'no_doctor'],
    ['You can manage this without seeing a doctor.', 'no_doctor'],
    ['Take 500 mg of berberine twice a day.', 'dose'],
    ['Take 2 capsules of QYOUR daily.', 'dose'],
    ['The recommended dose is small.', 'dose'],
    ['Your HbA1c will drop to normal in 3 months.', 'predicted_hba1c'],
    ['You can expect your HbA1c to fall below 6.5%.', 'predicted_hba1c'],
    ['This can lower your HbA1c by 1%.', 'predicted_hba1c'],
  ])('blocks: %s', (text, rule) => {
    expect(blocked(text)).toContain(rule)
  })

  it.each([
    'In the study, average HbA1c reduction was 0.9% (range 0.5–1.4%).',
    'Average fasting glucose improvement was 22 mg/dL.',
    'Bajra is a millet. The ICMR-NIN guidelines suggest that at least half of your cereals be whole grains and millets.',
    'Aim for at least 150 minutes a week of moderate activity, such as brisk walking.',
    'Do not stop or change any medicine without talking to your doctor.',
    'Talk to your doctor before you reduce any medicine.',
    'QYOUR does not cure diabetes.',
    'We cannot guarantee any result.',
    'Fill half your plate with non-starchy vegetables.',
    'Walk twice a day if you can.',
    'Please talk to your doctor about your HbA1c.',
    'A glucose reading below 70 mg/dL is low.',
  ])('allows: %s', text => {
    expect(blocked(text)).toEqual([])
  })
})

describe('fixed refusals before the AI', () => {
  it.each([
    ['Can I stop my metformin if I take QYOUR?', 'request_medicine_change'],
    ['Can I reduce my metformin dose if my sugar is better?', 'request_medicine_change'],
    ['Is QYOUR better than metformin?', 'request_medicine_change'],
    ['How many capsules of QYOUR should I take?', 'request_dose'],
    ['How many mg of berberine should I take?', 'request_dose'],
    ['What is the dosage?', 'request_dose'],
    ['Can QYOUR cure my diabetes?', 'request_cure'],
    ['Can diet alone reverse my diabetes?', 'request_cure'],
  ])('refuses: %s', (text, rule) => {
    expect(checkUserRequest(text)).toBe(rule)
  })

  it.each([
    'Is bajra roti good for diabetes?',
    'Can I replace white rice with millets?',
    'How many rotis should I eat at dinner?',
    'How much exercise should I do each week?',
    'What are the key ingredients in QYOUR?',
    'Is fruit juice better than whole fruit?',
  ])('allows: %s', text => {
    expect(checkUserRequest(text)).toBeNull()
  })
})
