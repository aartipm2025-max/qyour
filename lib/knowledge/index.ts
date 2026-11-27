import { readFileSync } from 'fs'
import { join } from 'path'
import { KNOWLEDGE_FILES, type KnowledgeId } from './ids'

export { KNOWLEDGE_FILES, KNOWLEDGE_TITLES, type KnowledgeId } from './ids'

let cache: Record<KnowledgeId, string> | null = null

/** <!-- ... --> blocks hold unconfirmed points (TODO). They are never shown to the AI. */
export function stripComments(text: string): string {
  return text.replace(/<!--[\s\S]*?-->/g, '')
}

/** Approved knowledge files. The chat answers ONLY from these. */
export function loadKnowledge(): Record<KnowledgeId, string> {
  if (cache) return cache
  const dir = join(process.cwd(), 'lib', 'knowledge')
  const out = {} as Record<KnowledgeId, string>
  for (const id of KNOWLEDGE_FILES) out[id] = stripComments(readFileSync(join(dir, `${id}.md`), 'utf8'))
  cache = out
  return out
}
