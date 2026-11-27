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
  { value: '50',    label: 'Patients' },
  { value: '12',    label: 'Weeks' },
  { value: '−0.9%', label: 'Avg HbA1c change' },
]

/** The 3 key study numbers. Always visible, never collapsed. */
export function StatCards() {
  return (
    <div className="grid grid-cols-3 gap-3 md:gap-4">
      {KEY_STATS.map(s => (
        <div key={s.label} className="card text-center py-5 px-2 md:py-6 md:px-4">
          <p className="font-playfair text-[1.625rem] md:text-[2rem] leading-none font-normal text-brown-900">{s.value}</p>
          <p className="font-inter text-[10.5px] md:text-[11px] uppercase tracking-[0.1em] text-brown-400 mt-2.5 leading-snug">{s.label}</p>
        </div>
      ))}
    </div>
  )
}

/** The study limitation. Must stay visible wherever results are shown. Never collapse it. */
export function SingleArmNote() {
  return (
    <div role="note" className="rounded-xl2 border border-black bg-white px-5 py-3.5">
      <p className="font-inter text-[13px] font-medium text-brown-900">
        Single-arm study without a control group: early evidence, not proof.
      </p>
    </div>
  )
}

export function StudyFactList() {
  return (
    <ul className="space-y-2">
      {STUDY_FACTS.map(f => (
        <li key={f} className="body-sm text-brown-700 flex items-start gap-2">
          <span aria-hidden="true" className="mt-2 w-1.5 h-1.5 rounded-full bg-black shrink-0" />
          {f}
        </li>
      ))}
    </ul>
  )
}
