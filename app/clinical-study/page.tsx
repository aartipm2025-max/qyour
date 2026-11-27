import Expandable from '@/components/ui/Expandable'
import { StatCards, SingleArmNote } from '@/components/ui/StudyFacts'

export default function ClinicalStudyPage() {
  return (
    <>
      {/* Hero */}
      <section className="pt-24 md:pt-32 pb-16 px-4">
        <div className="container-content max-w-3xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h1 className="heading-1">The Clinical Study</h1>
            <p className="body-lg">A small 12-week study of 50 patients.</p>
          </div>
          <StatCards />
          {/* Always visible, never collapsed */}
          <div className="text-center"><SingleArmNote /></div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-content max-w-3xl mx-auto">
          <Expandable title="Study design" summary="Single-arm, 50 patients, 12 weeks.">
            <ul className="space-y-2 body-base text-brown-700">
              <li>Single-arm study, no control group</li>
              <li>50 patients</li>
              <li>12 weeks</li>
            </ul>
          </Expandable>

          <Expandable title="Results" summary="Average HbA1c down 0.9%, fasting glucose improved by 22 mg/dL on average.">
            <ul className="space-y-2 body-base text-brown-700">
              <li>Average HbA1c reduction 0.9% (range 0.5–1.4%)</li>
              <li>Average fasting glucose improvement 22 mg/dL</li>
            </ul>
          </Expandable>

          <Expandable title="Completion and side effects" summary="46 of 50 completed; side effects were mild and digestive.">
            <ul className="space-y-2 body-base text-brown-700">
              <li>92% completion (46 of 50)</li>
              <li>Under 5% side effects, mild digestive only</li>
            </ul>
          </Expandable>
        </div>
      </section>
    </>
  )
}
