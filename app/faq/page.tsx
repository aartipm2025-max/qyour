import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Expandable from '@/components/ui/Expandable'
import { SingleArmNote } from '@/components/ui/StudyFacts'

const faqs = [
  {
    q: 'Who is QYOUR designed for?',
    summary: 'Adults recently diagnosed with Type 2 diabetes or prediabetes, not on insulin.',
    a: 'Adults recently diagnosed with Type 2 diabetes or prediabetes (HbA1c 5.7-7.5%), not on insulin. Not for: insulin users, HbA1c above 9%, pregnancy, under 18 - please see your doctor.',
  },
  {
    q: 'What did the study show?',
    summary: 'A small 12-week single-arm study of 50 patients.',
    a: 'In a 12-week single-arm study of 50 patients, average HbA1c fell by 0.9% (range 0.5–1.4%) and fasting glucose improved by 22 mg/dL on average. 46 of 50 completed it. There was no control group, so this is early evidence, not proof, and it cannot predict your own results.',
  },
  {
    q: 'Can I take QYOUR with my diabetes medication?',
    summary: 'Talk to your doctor first.',
    a: 'Talk to your doctor before adding any supplement to your medicines.',
  },
  {
    q: 'Are there any side effects?',
    summary: 'In the study, under 5% had side effects, all mild and digestive.',
    a: 'In the 12-week study, under 5% of participants had side effects, and these were mild and digestive only.',
  },
  {
    q: 'What is in QYOUR?',
    summary: 'Six key ingredients.',
    a: 'Berberine HCl, Bitter Melon Extract, Gymnema Sylvestre, Fenugreek Seed, Cinnamon Extract and Chromium Picolinate.',
  },
  {
    q: 'How do I take QYOUR?',
    summary: 'This prototype gives no dosing instructions.',
    a: 'QYOUR is a portfolio prototype and is not for sale, so this site gives no dosing instructions. Ask your doctor about any supplement.',
  },
  {
    q: 'Is QYOUR approved by Indian regulatory bodies?',
    summary: 'This prototype makes no regulatory claims.',
    a: 'QYOUR is a portfolio prototype that never launched. This site makes no regulatory or certification claims.',
  },
  {
    q: 'Will I still need to see my doctor?',
    summary: 'Yes.',
    a: 'Yes. QYOUR is a supplement, not a replacement for medical care. Keep up regular check-ups with your doctor.',
  },
  {
    q: 'How is QYOUR different from other diabetes supplements?',
    summary: 'It was designed for one group, with a doctor involved.',
    a: 'It was designed for one group: people recently diagnosed, at an early stage, with a doctor involved. So far its evidence is one small single-arm study.',
  },
]

export default function FAQPage() {
  return (
    <>
      <section className="pt-24 md:pt-28 pb-12 px-4">
        <div className="container-content max-w-2xl mx-auto text-center space-y-6">
          <h1 className="heading-1">Frequently Asked Questions</h1>
          <p className="body-lg">About QYOUR, a portfolio prototype.</p>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-content max-w-3xl mx-auto">
          <div className="mb-10"><SingleArmNote /></div>
          {faqs.map(faq => (
            <Expandable key={faq.q} title={faq.q} summary={faq.summary} as="h3">
              <p className="body-base text-brown-700">{faq.a}</p>
            </Expandable>
          ))}
        </div>
      </section>

      <section className="section border-t border-black/[0.12]">
        <div className="container-content max-w-2xl mx-auto text-center space-y-6">
          <h2 className="heading-2">Still Have Questions?</h2>
          <Link href="/contact" className="btn-primary">
            Contact <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </>
  )
}
