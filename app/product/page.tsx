import Expandable from '@/components/ui/Expandable'
import { StatCards, SingleArmNote, StudyFactList } from '@/components/ui/StudyFacts'

const KEY_INGREDIENTS = [
  'Berberine HCl',
  'Bitter Melon Extract',
  'Gymnema Sylvestre',
  'Fenugreek Seed',
  'Cinnamon Extract',
  'Chromium Picolinate',
]

export default function ProductPage() {
  return (
    <>
      {/* Hero */}
      <section className="pt-24 md:pt-28 pb-12 bg-gradient-hero px-4">
        <div className="container-content max-w-3xl mx-auto text-center space-y-6">
          <h1 className="heading-1">The supplement</h1>
          <p className="body-lg max-w-xl mx-auto">
            A supplement combining six ingredients, studied in a small 12-week single-arm study. Not a medicine.
          </p>
          <p role="note" className="inline-block font-inter text-sm font-semibold text-brown-900 border-2 border-black rounded-pill px-5 py-2">
            Not for sale: prototype
          </p>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-content max-w-3xl mx-auto space-y-4">
          <div id="ingredients" className="scroll-mt-32">
            <Expandable title="Key ingredients" summary="Six ingredients.">
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {KEY_INGREDIENTS.map(name => (
                  <li key={name} className="body-base text-brown-800">{name}</li>
                ))}
              </ul>
            </Expandable>
          </div>

          <div className="pt-4 space-y-3">
            <h2 className="heading-3">Study facts</h2>
            <StatCards />
            <SingleArmNote />
          </div>

          <Expandable title="All study facts" summary="The full list of what the 12-week study measured.">
            <StudyFactList />
          </Expandable>

          {/* Planned launch pricing: information only. No buy buttons, no cart. */}
          <section aria-labelledby="planned-pricing" className="rounded-xl2 border border-gray-200 bg-white px-5 py-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="planned-pricing" className="font-inter text-sm font-semibold text-brown-900">Planned launch pricing</h2>
              <span className="font-inter text-xs font-semibold tracking-widest uppercase text-taupe-600">Planned, never offered</span>
            </div>
            <ul className="grid grid-cols-3 gap-2 text-center">
              {[
                { price: 'Rs 699', period: '/month' },
                { price: 'Rs 1,799', period: '/quarter' },
                { price: 'Rs 6,299', period: '/year' },
              ].map(p => (
                <li key={p.period} className="rounded-xl bg-cream-100 px-2 py-3">
                  <p className="font-inter text-sm font-semibold text-brown-900">{p.price}</p>
                  <p className="font-inter text-xs text-brown-600">{p.period}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </section>
    </>
  )
}
