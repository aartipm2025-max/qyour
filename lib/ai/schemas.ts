import { z } from 'zod'
import { KNOWLEDGE_FILES, type KnowledgeId } from '../knowledge/ids'

// ── AI outputs (every response is validated) ──────────────────────
const tip = z.string().trim().min(3).max(220)

/** Quiz: diet and activity only. No dosage, timeline or urgency. */
export const QuizPlanSchema = z
  .object({
    dietTips: z.array(tip).min(1).max(6),
    activityTips: z.array(tip).min(1).max(5),
  })
  .strict()
export type QuizPlan = z.infer<typeof QuizPlanSchema>

// When the model has no answer it may send null/empty fields; accept that and treat it as "not found".
// Unknown source IDs are dropped (the route requires at least one known source to show an answer).
export const ChatAnswerSchema = z.object({
  inKnowledge: z.boolean(),
  answer: z.string().max(1200).nullish().transform(v => (v ?? '').trim()),
  sources: z
    .array(z.string())
    .max(10)
    .nullish()
    .transform((v): KnowledgeId[] => (v ?? []).filter(isKnowledgeId)),
})

function isKnowledgeId(id: string): id is KnowledgeId {
  return (KNOWLEDGE_FILES as readonly string[]).includes(id)
}
export type ChatAnswer = z.infer<typeof ChatAnswerSchema>

export const InsightSchema = z.object({ insight: z.string().trim().min(10).max(600) })

// ── Request bodies ────────────────────────────────────────────────
export const ChatRequestSchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().trim().min(1).max(1500) }))
    .min(1)
    .max(30),
})

const reading = z.number().finite().min(20).max(600)
export const InsightRequestSchema = z.object({
  entries: z
    .array(z.object({ date: z.string().max(20), fasting: reading, postMeal: reading.optional() }))
    .min(1)
    .max(60),
})
