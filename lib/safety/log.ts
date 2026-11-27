// Safety log. NEVER include user text, answers, readings, names or emails — only the feature and rule IDs.
export type SafetyEvent = 'red_flag' | 'doctor_first' | 'request_refused' | 'claim_blocked' | 'ungrounded' | 'ai_error'

export function logSafety(event: SafetyEvent, feature: 'quiz' | 'chat' | 'insight', ruleIds: string[] = []) {
  console.info(JSON.stringify({ type: 'qyour_safety', event, feature, ruleIds, at: new Date().toISOString() }))
}
