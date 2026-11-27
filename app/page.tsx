import Expandable from '@/components/ui/Expandable'
import { StatCards, SingleArmNote, StudyFactList } from '@/components/ui/StudyFacts'
import { PATH_STEPS } from '@/components/ui/PathProgress'

const KEY_INGREDIENTS = [
  'Berberine HCl',
  'Bitter Melon Extract',
  'Gymnema Sylvestre',
  'Fenugreek Seed',
  'Cinnamon Extract',
  'Chromium Picolinate',
]

const STEP_DETAILS = [
  'Answer 8 short questions. Safety questions come first, so anyone who should see a doctor first is sent there straight away.',
  'If you are a fit, the AI suggests simple diet and activity steps. It never gives a dose, predicts lab results or advises on medicines.',
  'If your answers or readings need a doctor, you are offered a consultation (a demo in this prototype).',
  'If QYOUR could suit you, you can join the waitlist (a demo: nothing is stored).',
]

export default function HomePage() {
  return (
    <>
      {/* ── FIRST SCREEN ─────────────────────────────────────── */}
      <section className="bg-white pt-24 md:pt-32 pb-12 px-4">
        <div className="container-content max-w-3xl mx-auto text-center space-y-6">
          <h1 className="heading-1 text-balance">
            Just diagnosed with Type 2 diabetes or prediabetes?
          </h1>

          <p className="body-lg max-w-xl mx-auto text-balance">
            For adults recently diagnosed with Type 2 diabetes or prediabetes (HbA1c 5.7-7.5%), not on insulin.
          </p>

          <p role="note" className="font-inter text-sm font-medium text-brown-900 max-w-xl mx-auto border border-gray-200 rounded-xl2 px-4 py-3">
            Not for: insulin users, HbA1c above 9%, pregnancy, under 18 - please see your doctor.
          </p>

          <div className="pt-4 max-w-xl mx-auto space-y-3">
            <StatCards />
            <SingleArmNote />
          </div>
        </div>
      </section>

      {/* ── SECTIONS: heading + summary, details collapsed ───── */}
      <section className="section bg-cream-100">
        <div className="container-content max-w-3xl mx-auto space-y-4">
          <Expandable
            title="Your path, in 4 steps"
            summary={PATH_STEPS.join(' → ')}
          >
            <ol className="space-y-4">
              {PATH_STEPS.map((step, i) => (
                <li key={step} className="flex gap-4">
                  <span className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center shrink-0 font-playfair text-brown-900">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-inter text-sm font-semibold text-brown-900">{step}</p>
                    <p className="body-sm text-brown-600">{STEP_DETAILS[i]}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Expandable>

          <Expandable
            title="What the study found"
            summary="A small 12-week study of 50 patients. Early evidence, not proof."
          >
            <StudyFactList />
          </Expandable>

          <Expandable
            title="What's in the supplement"
            summary="Six key ingredients."
          >
            <p className="font-inter text-xs font-semibold tracking-widest uppercase text-taupe-600 mb-3">Key ingredients</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {KEY_INGREDIENTS.map(name => (
                <li key={name} className="body-sm text-brown-800">{name}</li>
              ))}
            </ul>
          </Expandable>

          <Expandable
            title="Track your readings"
            summary="Log your glucose readings in the dashboard demo."
          >
            <p className="body-base text-brown-700">
              The dashboard shows your readings over time. If a reading needs attention, it suggests talking to a doctor.
            </p>
          </Expandable>
        </div>
      </section>
    </>
  )
}
