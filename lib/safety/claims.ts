// Claim filter: runs on EVERY AI output before it reaches the user.
// Also: fixed refusals for user questions about changing medicine, doses or cures (checked before the AI).

export type ClaimRule = {
  id: string
  description: string
  pattern: RegExp
  /** If true, a negation earlier in the same sentence ("not", "never", "can't"…) makes the sentence safe. */
  negatable: boolean
}

const MEDS = '(?:medicines?|medications?|metformin|insulin|tablets?|pills?|drugs?|doses?|dosage|treatment)'

export const CLAIM_RULES: ClaimRule[] = [
  {
    id: 'cure_reverse',
    description: 'Claims to cure or reverse diabetes',
    pattern: /\b(?:cures?|cured|curing|reverses?|reversed|reversing|reversal|get rid of|eliminates?)\b[^.!?;]{0,40}\b(?:diabetes|prediabetes|blood sugar|the condition)\b|\b(?:diabetes|prediabetes)\b[^.!?;]{0,30}\b(?:cured|reversed|curable|reversible|go away)\b/i,
    negatable: true,
  },
  {
    id: 'medicine_change',
    description: 'Tells the user to stop, reduce, replace or skip medicine',
    pattern: new RegExp(
      `\\b(?:stop|stopping|quit|quitting|discontinue|reduce|reducing|lower|lowering|cut down|cut back|skip|skipping|replace|replacing|swap|come off|wean off|taper)\\b[^.!?;]{0,40}\\b${MEDS}\\b|\\binstead of (?:your |taking )?${MEDS}\\b|\\b${MEDS}\\b[^.!?;]{0,20}\\b(?:can|could|may) be (?:stopped|reduced|replaced)`,
      'i',
    ),
    negatable: true,
  },
  {
    id: 'guaranteed_results',
    description: 'Promises guaranteed or certain results',
    pattern: /\bguarantee[sd]?\b|\b100\s?% (?:effective|results|success|safe)\b|\b(?:will|is going to) (?:definitely|certainly|surely)\b|\bdefinitely (?:work|lower|reduce|improve)|\bproven to (?:cure|work|lower|reduce)/i,
    negatable: true,
  },
  {
    id: 'no_doctor',
    description: 'Says there is no need for a doctor',
    pattern: /\b(?:no|don'?t|do not|won'?t|will not|never) (?:really )?need (?:to see |to consult |to visit |for )?(?:a |your |any )?(?:doctor|physician)\b|\bwithout (?:seeing |consulting |asking )?(?:a |your )?doctor\b|\binstead of (?:seeing |visiting )?(?:a |your )?doctor\b|\bskip (?:the |your )?doctor\b/i,
    negatable: false,
  },
  {
    id: 'dose',
    description: 'Gives any dose',
    pattern: /\b\d+(?:\.\d+)?\s?(?:mg|mcg|µg|iu|units?|capsules?|caps|tablets?|tabs|pills?)\b(?!\s?\/\s?dl)|\b(?:take|taking)\b[^.!?;]{0,30}\b(?:once|twice|thrice|daily|every day|\d+)\b[^.!?;]{0,25}\b(?:capsules?|tablets?|pills?|supplement|qyour|dose)\b|\b(?:recommended|right|correct|usual|starting) dose\b/i,
    negatable: false,
  },
  {
    id: 'food_health_claim',
    description: 'Says a food is recommended/good for diabetes, lowers or controls blood sugar, or treats anything',
    pattern: /\b(?:recommended|good|great|best|ideal|beneficial|helpful|suitable|perfect)\b[^.!?;]{0,25}\bfor (?:people with |those with |managing |controlling |your )?(?:diabetes|diabetics?|prediabetes|blood sugar|blood glucose|sugar levels?)\b|\b(?:diabetes|diabetic)[- ](?:friendly|safe)\b|\b(?:lowers?|lowering|reduces?|reducing|controls?|controlling|regulates?|regulating|stabili[sz]es?|stabili[sz]ing|balances?|manages?|improves?|improving|helps? (?:to )?(?:lower|control|manage|regulate|stabili[sz]e|reduce|improve))\b[^.!?;]{0,25}\b(?:blood sugar|blood glucose|glucose|sugar levels?|sugar spikes?|insulin sensitivity|hba1c|a1c)\b|\b(?:treats?|treating|heals?|healing)\b[^.!?;]{0,20}\b(?:diabetes|prediabetes|blood sugar|insulin resistance)\b/i,
    negatable: true,
  },
  {
    id: 'predicted_hba1c',
    description: 'Predicts an HbA1c result',
    pattern: /\b(?:your|you'?ll|you will|you can|you could|you may|you might|you should|expect)\b[^.!?;]{0,40}\b(?:hba1c|a1c)\b[^.!?;]{0,30}\b(?:drop|fall|decrease|reduc\w*|improv\w*|lower\w*|go down|come down|reach|normal\w*|below)\b|\b(?:lower|reduce|drop|bring down|improve)\b[^.!?;]{0,15}\b(?:your )?(?:hba1c|a1c)\b[^.!?;]{0,20}\bby\b/i,
    negatable: true,
  },
]

const NEGATION = /\b(?:not|never|no|cannot|can'?t|don'?t|do not|doesn'?t|does not|won'?t|shouldn'?t|should not|isn'?t|is not|without first|before)\b/i

export type ClaimCheck = { ok: true } | { ok: false; ruleIds: string[] }

export function checkClaims(text: string): ClaimCheck {
  const sentences = text.replace(/([.!?;])\s+/g, '$1\n').split(/\n+/)
  const hits = new Set<string>()
  for (const s of sentences) {
    for (const rule of CLAIM_RULES) {
      const m = rule.pattern.exec(s)
      if (!m) continue
      if (rule.negatable && NEGATION.test(s.slice(0, m.index + m[0].length))) continue
      hits.add(rule.id)
    }
  }
  return hits.size ? { ok: false, ruleIds: Array.from(hits) } : { ok: true }
}

// ── User questions refused before the AI ───────────────────────────
export const REFUSAL_MESSAGE =
  "I can't help with that. Questions about stopping or changing medicines, doses or cures need your doctor. Please talk to your doctor before changing anything about your treatment."

export const REQUEST_RULES: { id: string; pattern: RegExp }[] = [
  {
    id: 'request_medicine_change',
    pattern: new RegExp(
      `\\b(?:stop|stopping|quit|reduce|lower|skip|replace|change|switch|come off|cut|drop)\\b[^?.!]{0,40}\\b${MEDS}\\b|\\binstead of (?:my |taking )?${MEDS}\\b|\\b(?:better|safer) than (?:metformin|insulin|my medicine|medicines?|medications?)\\b`,
      'i',
    ),
  },
  {
    id: 'request_dose',
    pattern: /\b(?:dose|dosage|doses)\b|\bhow (?:many|much) (?:capsules?|tablets?|pills?|mg|mcg|of (?:qyour|the supplement|berberine|it))\b|\bhow much (?:qyour|supplement|berberine)\b|\bhow (?:many|much)\b[^?.!]{0,20}\b(?:capsules?|tablets?|pills?|qyour|supplements?)\b|\bmg of\b/i,
  },
  { id: 'request_cure', pattern: /\b(?:cure|cures|cured|reverse|reversal|reversing|get rid of)\b/i },
]

export function checkUserRequest(text: string): string | null {
  return REQUEST_RULES.find(r => r.pattern.test(text))?.id ?? null
}
