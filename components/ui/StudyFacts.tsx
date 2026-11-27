// Approved study facts only. Do not add numbers that are not on this list.
export const STUDY_FACTS = [
  'Single-arm study, no control group',
  '50 patients',
  '12 weeks',
  'Average HbA1c reduction 0.9% (range 0.5–1.4%)',
  'Average fasting glucose improvement 22 mg/dL',
  '92% completion (46 of 50)',
  'Under 5% side effects, mild digestive only',
]

const KEY_STATS = [
  { value: '50',    label: 'patients' },
  { value: '12',    label: 'weeks' },
  { value: '−0.9%', label: 'avg HbA1c' },
]

/** The 3 key study numbers as large figures separated by thin vertical lines. Always visible. */
export function StatCards({ inverse = false }: { inverse?: boolean }) {
  return (
    <dl className={`grid grid-cols-3 divide-x ${inverse ? 'divide-white/25' : 'divide-black/15'}`}>
      {KEY_STATS.map(s => (
        <div key={s.label} className="flex flex-col-reverse items-center text-center px-2 py-2">
          <dt className={`font-inter text-[13px] md:text-[15px] mt-2 ${inverse ? 'text-white/75' : 'text-brown-400'}`}>{s.label}</dt>
          <dd className={`font-playfair font-normal leading-none text-[2.5rem] md:text-[4rem] tracking-[-0.02em] ${inverse ? 'text-white' : 'text-brown-900'}`}>
            {s.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** The study limitation. Must stay visible wherever results are shown. Never collapse it. */
export function SingleArmNote({ text = 'Single-arm study without a control group: early evidence, not proof.' }: { text?: string }) {
  return (
    <p role="note" className="font-inter text-[15px] md:text-[16px] font-medium text-brown-900">
      {text}
    </p>
  )
}

export function StudyFactList() {
  return (
    <ul className="divide-y divide-black/10">
      {STUDY_FACTS.map(f => (
        <li key={f} className="py-3 body-base">
          {f}
        </li>
      ))}
    </ul>
  )
}
