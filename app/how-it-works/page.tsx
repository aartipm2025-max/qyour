import Expandable from '@/components/ui/Expandable'
import { PATH_STEPS } from '@/components/ui/PathProgress'

const STEPS = [
  {
    summary: 'Answer 8 short questions, safety questions first.',
    detail: 'We ask about your age, pregnancy, diagnosis, latest HbA1c, diabetes medicines and warning symptoms first. If any answer means you should see a doctor first, we tell you straight away and no plan is shown.',
  },
  {
    summary: 'Simple diet and activity suggestions from an AI model.',
    detail: 'The AI only suggests general diet and activity steps. It never gives a dose, predicts lab results or advises on medicines. Not medical advice.',
  },
  {
    summary: 'When your answers or readings need it, you are pointed to a doctor.',
    detail: 'If your quiz answers or a dashboard reading need a doctor, you are offered a consultation. In this prototype the booking is a demo: no real appointment is booked.',
  },
  {
    summary: 'If QYOUR could suit you, join the waitlist.',
    detail: 'Name and email only. This is a prototype: nothing is stored.',
  },
]

export default function HowItWorksPage() {
  return (
    <>
      <section className="pt-24 md:pt-28 pb-12 bg-gradient-hero px-4">
        <div className="container-content max-w-3xl mx-auto text-center space-y-6">
          <h1 className="heading-1">How It Works</h1>
          <p className="body-lg max-w-2xl mx-auto">{PATH_STEPS.join(' → ')}</p>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-content max-w-3xl mx-auto space-y-4">
          {PATH_STEPS.map((title, i) => (
            <Expandable key={title} title={`${i + 1}. ${title}`} summary={STEPS[i].summary}>
              <p className="body-base text-brown-700">{STEPS[i].detail}</p>
            </Expandable>
          ))}
        </div>
      </section>
    </>
  )
}
