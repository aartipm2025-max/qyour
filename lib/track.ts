// Funnel events. These never include personal data: only the event name is sent.
// Sent to Umami Cloud when its script is loaded (see app/layout.tsx); otherwise this does nothing.
export type FunnelEvent =
  | 'quiz_started'
  | 'quiz_completed'
  | 'routed_to_doctor'
  | 'consult_booked'
  | 'waitlist_joined'

declare global {
  interface Window {
    umami?: { track: (event: string) => void }
  }
}

export function track(event: FunnelEvent) {
  try {
    window.umami?.track(event)
  } catch {
    // analytics must never break the page
  }
}
