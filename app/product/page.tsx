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
        </div>
      </section>
    </>
  )
}
