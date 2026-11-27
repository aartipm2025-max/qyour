// Groq client: timeout, 2 retries, backup model, zod validation of every response.
import type { ZodTypeAny, output } from 'zod'

export const PRIMARY_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b'
export const BACKUP_MODEL = process.env.GROQ_BACKUP_MODEL || 'openai/gpt-oss-20b'
export const TEMPERATURE = 0.2

const TIMEOUT_MS = 15_000
const RETRIES = 2 // per model, after the first attempt
const TOTAL_BUDGET_MS = 50_000 // stay inside the route's maxDuration

export class AIUnavailableError extends Error {}

type Message = { role: 'system' | 'user' | 'assistant'; content: string }

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

function parseJSON(text: string): unknown {
  const cleaned = text.replace(/```(?:json)?/g, '').trim()
  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')
  if (start === -1 || end <= start) throw new Error('no JSON object')
  return JSON.parse(cleaned.slice(start, end + 1))
}

/** Calls Groq and returns a response that passed the zod schema, or throws AIUnavailableError. */
export async function completeJSON<S extends ZodTypeAny>(schema: S, messages: Message[], maxTokens = 1200): Promise<output<S>> {
  const key = process.env.GROQ_API_KEY
  if (!key) throw new AIUnavailableError('GROQ_API_KEY is not set')
  const started = Date.now()

  for (const model of [PRIMARY_MODEL, BACKUP_MODEL]) {
    for (let attempt = 0; attempt <= RETRIES; attempt++) {
      if (Date.now() - started > TOTAL_BUDGET_MS) throw new AIUnavailableError('time budget exceeded')
      if (attempt > 0) await sleep(500 * attempt)
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
      try {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
          body: JSON.stringify({
            model,
            messages,
            temperature: TEMPERATURE,
            max_tokens: maxTokens,
            response_format: { type: 'json_object' },
            reasoning_effort: 'low',
          }),
        })
        if (!res.ok) {
          console.warn(JSON.stringify({ type: 'qyour_ai', event: 'http_error', model, status: res.status }))
          // Auth or missing-model errors will not fix themselves: go to the backup model.
          // 400 (e.g. Groq "json_validate_failed"), 429 and 5xx are retried.
          if ([401, 403, 404].includes(res.status)) break
          continue
        }
        const data = await res.json()
        const text: string | undefined = data?.choices?.[0]?.message?.content
        if (!text) continue
        const parsed = schema.safeParse(parseJSON(text))
        if (parsed.success) return parsed.data
        // invalid shape: log field paths only (never content), then retry
        console.warn(JSON.stringify({ type: 'qyour_ai', event: 'schema_invalid', model, paths: parsed.error.issues.map(i => i.path.join('.')) }))
      } catch (e) {
        // timeout, network error or bad JSON: retry
        console.warn(JSON.stringify({ type: 'qyour_ai', event: 'call_failed', model, error: e instanceof Error ? e.name : 'unknown' }))
      } finally {
        clearTimeout(timer)
      }
    }
  }
  throw new AIUnavailableError('all models failed')
}
