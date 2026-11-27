import Expandable from '@/components/ui/Expandable'

export default function AboutPage() {
  return (
    <>
      <section className="pt-24 md:pt-28 pb-12 bg-gradient-hero px-4">
        <div className="container-content max-w-3xl mx-auto text-center space-y-6">
          <h1 className="heading-1">About QYOUR</h1>
          <p className="body-lg max-w-2xl mx-auto">
            QYOUR started from a simple question: could newly diagnosed people get a clear, safe plan early, with a doctor involved?
          </p>
          <p className="font-inter text-sm font-medium text-brown-900">Advised by 5 doctors.</p>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-content max-w-3xl mx-auto space-y-4">
          <Expandable title="What we stand for" summary="Honest claims, patients first, full transparency.">
            <ul className="space-y-4">
              {[
                { title: 'Honest claims', desc: 'We only state what our small study measured, including its limits.' },
                { title: 'Patient-first', desc: 'Safety comes first: risky cases are sent to a doctor.' },
                { title: 'Transparent', desc: 'We list every ingredient.' },
              ].map(v => (
                <li key={v.title}>
                  <p className="font-inter text-sm font-semibold text-brown-900">{v.title}</p>
                  <p className="body-sm text-brown-600">{v.desc}</p>
                </li>
              ))}
            </ul>
          </Expandable>

          <Expandable title="Roadmap" summary="v1 is the prototype now; v2 is designed, not built.">
            <div className="space-y-6">
              <div>
                <p className="font-inter text-xs font-semibold tracking-widest uppercase text-taupe-600 mb-2">v1 · now</p>
                <ul className="list-disc pl-5 space-y-1 body-base text-brown-700">
                  <li>Safe AI quiz</li>
                  <li>Grounded chat</li>
                  <li>Glucose tracker</li>
                  <li>Doctor booking</li>
                </ul>
              </div>
              <div>
                <p className="font-inter text-xs font-semibold tracking-widest uppercase text-taupe-600 mb-2">
                  v2 · next, based on user-journey data (designed, not built)
                </p>
                <ul className="list-disc pl-5 space-y-1 body-base text-brown-700">
                  <li>AI meal planner</li>
                  <li>Personalised insights</li>
                </ul>
              </div>
            </div>
          </Expandable>
        </div>
      </section>
    </>
  )
}
