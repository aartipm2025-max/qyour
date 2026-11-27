// Approved knowledge file IDs (no fs here, so the client and tests can import it).
export const KNOWLEDGE_FILES = [
  'study-facts',
  'key-ingredients',
  'faq',
  'how-qyour-works',
  'diet-and-activity',
] as const
export type KnowledgeId = (typeof KNOWLEDGE_FILES)[number]

export const KNOWLEDGE_TITLES: Record<KnowledgeId, string> = {
  'study-facts': 'Study facts',
  'key-ingredients': 'Key ingredients',
  faq: 'FAQ answers',
  'how-qyour-works': 'How QYOUR works',
  'diet-and-activity': 'Diet and activity (draft)',
}
