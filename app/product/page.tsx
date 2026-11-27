import Expandable from '@/components/ui/Expandable'
import Bottle from '@/components/ui/Bottle'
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
      <section className="px-4 md:px-6 pt-24 md:pt-32 pb-16 md:pb-24">
        <div className="container-content grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 items-center">
          <div className="md:col-span-7 space-y-6">
            <p className="eyebrow">Not for sale: prototype</p>
            <h1 className="heading-1">The supplement</h1>
            <p className="body-lg max-w-xl">
              A supplement combining six ingredients, studied in a small 12-week single-arm study. Not a medicine.
            </p>
          </div>
          <div className="md:col-span-5 lg:col-span-4 lg:col-start-9">
            <Bottle id="product-bottle" className="max-w-[220px] md:max-w-[300px] mx-auto md:ml-auto md:mr-0" />
          </div>
        </div>
      </section>

      {/* Key ingredients */}
      <section id="ingredients" className="scroll-mt-32 px-4 md:px-6 py-16 md:py-20 border-t border-black/[0.12]">
        <div className="container-content grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8">
          <h2 className="heading-2 md:col-span-4">Key ingredients</h2>
          <ul className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 sm:gap-x-10 border-t border-black/10 sm:border-t-0">
            {KEY_INGREDIENTS.map(name => (
              <li key={name} className="py-4 border-b border-black/10 body-base">{name}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Study facts */}
      <section className="px-4 md:px-6 py-16 md:py-20 border-t border-black/[0.12]">
        <div className="container-content max-w-4xl space-y-10">
          <h2 className="heading-2">Study facts</h2>
          <StatCards />
          <div className="text-center">
            <SingleArmNote />
          </div>
          <Expandable title="All study facts" summary="The full list of what the 12-week study measured.">
            <StudyFactList />
          </Expandable>
        </div>
      </section>

      {/* Planned launch pricing: information only. No buy buttons, no cart. */}
      <section aria-labelledby="planned-pricing" className="px-4 md:px-6 py-16 md:py-20 border-t border-black/[0.12]">
        <div className="container-content grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8">
          <div className="md:col-span-4 space-y-2">
            <h2 id="planned-pricing" className="heading-3">Planned launch pricing</h2>
            <p className="eyebrow">Planned, never offered</p>
          </div>
          <dl className="md:col-span-8 grid grid-cols-3 divide-x divide-black/15">
            {[
              { price: 'Rs 699', period: '/month' },
              { price: 'Rs 1,799', period: '/quarter' },
              { price: 'Rs 6,299', period: '/year' },
            ].map(p => (
              <div key={p.period} className="flex flex-col-reverse items-center text-center px-2">
                <dt className="font-inter text-[14px] text-brown-400 mt-1">{p.period}</dt>
                <dd className="font-playfair text-[1.375rem] md:text-[1.75rem] text-brown-900">{p.price}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  )
}
