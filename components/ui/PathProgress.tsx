import { cn } from '@/lib/utils'

export const PATH_STEPS = [
  'Check your fit (2 min)',
  'Get your plan',
  'Talk to a doctor',
  'Join the launch waitlist',
] as const

/** Small 4-step progress indicator. `current` is 1-based. */
export default function PathProgress({ current, inverse = false }: { current: 1 | 2 | 3 | 4; inverse?: boolean }) {
  return (
    <nav aria-label="Your path">
      <p className={cn('eyebrow mb-3', inverse && 'text-white/75')}>
        Step {current} of {PATH_STEPS.length} · {PATH_STEPS[current - 1]}
      </p>
      <ol className="grid grid-cols-4 gap-1.5">
        {PATH_STEPS.map((label, i) => (
          <li key={label} aria-current={i + 1 === current ? 'step' : undefined}>
            <span
              className={cn(
                'block h-[3px]',
                i + 1 <= current ? (inverse ? 'bg-white' : 'bg-black') : inverse ? 'bg-white/25' : 'bg-black/10',
              )}
              aria-hidden="true"
            />
            <span className="sr-only">
              {label}
              {i + 1 < current ? ' (done)' : i + 1 === current ? ' (current)' : ''}
            </span>
          </li>
        ))}
      </ol>
    </nav>
  )
}
