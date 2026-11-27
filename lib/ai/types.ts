// Response shapes shared by the AI routes and the UI.
export type EscalateResponse = { kind: 'escalate'; level: 'emergency' | 'doctor'; message: string; reasons: string[] }
export type DoctorFirstResponse = { kind: 'doctor_first'; message: string }
export type ErrorResponse = { kind: 'error'; message: string }

export type QuizResponse =
  | EscalateResponse
  | DoctorFirstResponse
  | ErrorResponse
  | {
      kind: 'plan'
      route: 'fit' | 'meds'
      medsLine?: string
      dietTips: string[]
      activityTips: string[]
      fallback: boolean
      disclaimer: string
    }

export type ChatResponse =
  | EscalateResponse
  | DoctorFirstResponse
  | ErrorResponse
  | { kind: 'refused'; message: string }
  | { kind: 'not_found'; message: string; disclaimer: string }
  | { kind: 'blocked'; message: string; disclaimer: string }
  | { kind: 'answer'; answer: string; sources: { id: string; title: string }[]; disclaimer: string }

export type InsightResponse =
  | EscalateResponse
  | ErrorResponse
  | { kind: 'insight'; insight: string; fallback: boolean; disclaimer: string }

export const AI_ERROR_MESSAGE = "Sorry, we couldn't reach the AI right now. Please try again in a moment."
