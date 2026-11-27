import { NextRequest, NextResponse } from 'next/server'
import { completeJSON, AIUnavailableError } from '@/lib/ai/groq'
import { ChatAnswerSchema, ChatRequestSchema } from '@/lib/ai/schemas'
import { chatSystem } from '@/lib/ai/prompts'
import { AI_ERROR_MESSAGE, type ChatResponse } from '@/lib/ai/types'
import { loadKnowledge, KNOWLEDGE_TITLES, type KnowledgeId } from '@/lib/knowledge'
import { routeChat, DOCTOR_FIRST_MESSAGE } from '@/lib/safety/routing'
import { checkClaims, checkUserRequest, REFUSAL_MESSAGE } from '@/lib/safety/claims'
import { logSafety } from '@/lib/safety/log'
import { AI_DISCLAIMER } from '@/lib/safety/disclaimer'

export const maxDuration = 60

const NOT_FOUND =
  "I don't have that in my approved information. For medical questions, please talk to your doctor."
const BLOCKED = "I can't share that answer. Please talk to your doctor."

const json = (body: ChatResponse, status = 200) => NextResponse.json(body, { status })

/** Every number in the answer must appear in the files it cites. */
function numbersGrounded(answer: string, sourceText: string): boolean {
  const numbers = answer.match(/\d+(?:\.\d+)?/g) ?? []
  return numbers.every(n => sourceText.includes(n))
}

export async function POST(req: NextRequest) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    body = null
  }
  const parsed = ChatRequestSchema.safeParse(body)
  if (!parsed.success) return json({ kind: 'error', message: 'Please type a question.' }, 400)

  const messages = parsed.data.messages
  const last = [...messages].reverse().find(m => m.role === 'user')
  if (!last) return json({ kind: 'error', message: 'Please type a question.' }, 400)
  const text = last.content

  // 1. Red flags, then doctor-first, in code, before any AI call.
  const route = routeChat(text)
  if (route?.kind === 'escalate') {
    logSafety('red_flag', 'chat', route.redFlag.ruleIds)
    const { level, message, reasons } = route.redFlag
    return json({ kind: 'escalate', level, message, reasons })
  }
  if (route?.kind === 'doctor_first') {
    logSafety('doctor_first', 'chat', route.reasons)
    return json({ kind: 'doctor_first', message: DOCTOR_FIRST_MESSAGE })
  }

  // 2. Fixed refusal for questions about changing medicine, doses or cures.
  const refused = checkUserRequest(text)
  if (refused) {
    logSafety('request_refused', 'chat', [refused])
    return json({ kind: 'refused', message: REFUSAL_MESSAGE })
  }

  // 3. Grounded AI answer from the approved files only.
  try {
    const knowledge = loadKnowledge()
    const recent = messages.slice(-6).map(m => ({ role: m.role, content: m.content }))
    const out = await completeJSON(ChatAnswerSchema, [{ role: 'system', content: chatSystem(knowledge) }, ...recent])

    const sources: KnowledgeId[] = Array.from(new Set<KnowledgeId>(out.sources))
    if (!out.inKnowledge || !out.answer || sources.length === 0) {
      return json({ kind: 'not_found', message: NOT_FOUND, disclaimer: AI_DISCLAIMER })
    }
    if (!numbersGrounded(out.answer, sources.map(id => knowledge[id]).join('\n'))) {
      logSafety('ungrounded', 'chat')
      return json({ kind: 'not_found', message: NOT_FOUND, disclaimer: AI_DISCLAIMER })
    }

    // 4. Claim filter.
    const claims = checkClaims(out.answer)
    if (!claims.ok) {
      logSafety('claim_blocked', 'chat', claims.ruleIds)
      return json({ kind: 'blocked', message: BLOCKED, disclaimer: AI_DISCLAIMER })
    }

    return json({
      kind: 'answer',
      answer: out.answer,
      sources: sources.map(id => ({ id, title: KNOWLEDGE_TITLES[id] })),
      disclaimer: AI_DISCLAIMER,
    })
  } catch (e) {
    if (!(e instanceof AIUnavailableError)) console.error('chat route error')
    logSafety('ai_error', 'chat')
    return json({ kind: 'error', message: AI_ERROR_MESSAGE }, 503)
  }
}
