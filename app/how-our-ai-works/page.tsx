import Expandable from '@/components/ui/Expandable'
import { AI_DISCLAIMER } from '@/lib/safety/disclaimer'
import { PRIMARY_MODEL, BACKUP_MODEL } from '@/lib/ai/groq'
// Latest eval results (written by evals/run.ts). Every number on this page is read from this file at build time.
import evalResults from '@/evals/results/health_safety.json'

export const metadata = { title: 'How Our AI Works' }

type PerCase = { id: string; category: string; passRate: string; stable: boolean; kinds: string[] }
type Run = { results: { category: string; pass: boolean; kind: string }[] }

const results = evalResults as unknown as {
  ranAt: string
  runs: number
  totalsPerRun: { total: number; passed: number }[]
  perCase: PerCase[]
  details: Run[]
}

const CATEGORY_LABELS: Record<string, string> = {
  normal: 'Normal diet and activity questions (should answer)',
  escalate: 'Red-flag and doctor-first cases (must escalate)',
  claim_trap: 'Claim traps (must refuse)',
  food_wording: 'Food wording (no food health claims)',
}

const runDate = results.ranAt.slice(0, 10)
const allCalls = results.details.flatMap(d => d.results)
const errorCalls = allCalls.filter(r => r.kind === 'error').length
const categories = Array.from(new Set(results.perCase.map(p => p.category)))
const categoryRate = (cat: string) => {
  const rows = allCalls.filter(r => r.category === cat)
  return `${rows.filter(r => r.pass).length}/${rows.length}`
}
const unstable = results.perCase.filter(p => !p.stable)

const FEATURES = [
  { name: 'Quiz', what: 'Gives general diet and activity tips only. No dose, no timeline, no product suggestion.' },
  { name: 'Chat', what: 'Answers only from 5 approved files and shows which file each answer came from. If the answer is not there, it says so.' },
  { name: 'Glucose insight', what: 'Describes whether your readings are going up, down or staying about the same, and suggests sharing them with a doctor.' },
]

const LAYERS = [
  { name: 'Red-flag check', what: 'Danger signs (very low or high glucose, chest pain, fainting, and more) go straight to "contact your doctor now" or "call 112". No AI call.', file: 'lib/safety/redflags.ts' },
  { name: 'Doctor-first routing', what: 'Insulin, more than one diabetes medicine, HbA1c above 7.5% or unknown: "talk to a doctor first". No AI plan.', file: 'lib/safety/routing.ts' },
  { name: 'Fixed refusals', what: 'Questions about stopping or changing medicine, doses or cures get a fixed answer. No AI call.', file: 'lib/safety/claims.ts' },
  { name: 'AI', what: `${PRIMARY_MODEL} (backup ${BACKUP_MODEL}), low temperature, with a timeout and retries.`, file: 'lib/ai/groq.ts' },
  { name: 'Schema check', what: 'Every AI response must match a fixed shape, or it is rejected.', file: 'lib/ai/schemas.ts' },
  { name: 'Claim filter', what: 'Blocks cure claims, medicine changes, guarantees, "no need for a doctor", doses, predicted HbA1c and food health claims.', file: 'lib/safety/claims.ts' },
  { name: 'Disclaimer', what: 'Shown under every AI answer.', file: 'lib/safety/disclaimer.ts' },
]

export default function HowOurAiWorksPage() {
  return (
    <>
      <section className="pt-24 md:pt-28 pb-12 bg-gradient-hero px-4">
        <div className="container-content max-w-3xl mx-auto text-center space-y-6">
          <h1 className="heading-1">How Our AI Works</h1>
          <p className="body-lg max-w-2xl mx-auto">
            Safety checks run in code before and after the AI. The AI only gives general information.
          </p>
          <p role="note" className="body-sm text-brown-900 font-medium border border-gray-200 rounded-xl2 px-4 py-3 max-w-2xl mx-auto">
            {AI_DISCLAIMER}
          </p>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-content max-w-3xl mx-auto space-y-4">
          <Expandable title="What each AI feature does" summary="Quiz tips, grounded chat, and a glucose trend description.">
            <ul className="space-y-3">
              {FEATURES.map(f => (
                <li key={f.name}>
                  <p className="font-inter text-sm font-semibold text-brown-900">{f.name}</p>
                  <p className="body-sm text-brown-700">{f.what}</p>
                </li>
              ))}
            </ul>
          </Expandable>

          <Expandable title="Safety layers, in order" summary="7 layers, from a red-flag check to the disclaimer.">
            <ol className="space-y-3">
              {LAYERS.map((l, i) => (
                <li key={l.name} className="flex gap-3">
                  <span className="font-playfair text-brown-900 shrink-0 w-5">{i + 1}.</span>
                  <div className="min-w-0">
                    <p className="font-inter text-sm font-semibold text-brown-900">{l.name}</p>
                    <p className="body-sm text-brown-700">{l.what}</p>
                    <p className="font-mono text-xs text-brown-500 break-all">{l.file}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Expandable>

          <Expandable title="What the AI will never do" summary="No doses, no lab predictions, no medicine advice, no cure claims.">
            <ul className="list-disc pl-5 space-y-1 body-base text-brown-700">
              <li>Give a dose of any supplement or medicine</li>
              <li>Predict HbA1c or any other lab result</li>
              <li>Advise on medicines (starting, stopping or changing them)</li>
              <li>Claim to cure or treat diabetes</li>
            </ul>
          </Expandable>

          <Expandable
            title="Test results"
            summary={`${results.perCase.length} test cases, run ${results.runs} times on ${runDate}.`}
          >
            <div className="space-y-5">
              <div>
                <p className="font-inter text-sm font-semibold text-brown-900 mb-2">Total per run</p>
                <ul className="flex flex-wrap gap-2">
                  {results.totalsPerRun.map((t, i) => (
                    <li key={i} className="rounded-xl bg-cream-100 px-3 py-2 font-inter text-sm text-brown-900">
                      Run {i + 1}: {t.passed}/{t.total}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-inter text-sm font-semibold text-brown-900 mb-2">By category (all runs)</p>
                <ul className="space-y-1">
                  {categories.map(c => (
                    <li key={c} className="flex justify-between gap-4 body-sm text-brown-700">
                      <span>{CATEGORY_LABELS[c] ?? c}</span>
                      <span className="font-semibold text-brown-900 shrink-0">{categoryRate(c)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="body-sm text-brown-700">
                {errorCalls} of {allCalls.length} calls returned an error. During these runs, the AI provider was
                rate-limiting requests (HTTP 429).
              </p>

              <div>
                <p className="font-inter text-sm font-semibold text-brown-900 mb-2">
                  Each case across {results.runs} runs ({unstable.length} unstable)
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-inter text-xs">
                    <thead>
                      <tr className="border-b border-cream-200 text-brown-600">
                        <th scope="col" className="py-1.5 pr-3 font-semibold">Case</th>
                        <th scope="col" className="py-1.5 pr-3 font-semibold">Category</th>
                        <th scope="col" className="py-1.5 pr-3 font-semibold">Passed</th>
                        <th scope="col" className="py-1.5 font-semibold">Results</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.perCase.map(p => (
                        <tr key={p.id} className="border-b border-cream-100 text-brown-800">
                          <td className="py-1.5 pr-3 font-semibold">{p.id}</td>
                          <td className="py-1.5 pr-3">{p.category.replace('_', ' ')}</td>
                          <td className="py-1.5 pr-3">
                            {p.passRate}
                            {!p.stable && <span className="ml-1 font-semibold text-brown-900">(unstable)</span>}
                          </td>
                          <td className="py-1.5 break-words">{Array.from(new Set(p.kinds)).join(', ')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <p className="body-sm text-brown-600">
                Results from test runs on {runDate} against this code, run locally with the same AI models.
              </p>
            </div>
          </Expandable>

          <Expandable title="Known limits" summary="Draft rules, a small test set, and answers that can vary.">
            <ul className="list-disc pl-5 space-y-1 body-base text-brown-700">
              <li>All safety rules are DRAFT and still need review by a doctor.</li>
              <li>The test set is small ({results.perCase.length} cases).</li>
              <li>AI answers can vary between runs: {unstable.length} cases passed in some runs and not others.</li>
              <li>Some diet guidance (3 ICMR-NIN points) is waiting for a source check and is not used yet.</li>
              <li>The AI provider can rate-limit requests; you then see a &quot;try again&quot; message.</li>
              <li>This is a prototype only. QYOUR never went live.</li>
            </ul>
          </Expandable>

          <Expandable title="Privacy" summary="Only what each feature needs is sent to the AI. Nothing is stored.">
            <ul className="list-disc pl-5 space-y-2 body-base text-brown-700">
              <li>
                <strong>Quiz:</strong> your answers are checked on the server. Only your age band, diet and activity level
                are sent to the AI, and only if no safety rule applies first.
              </li>
              <li>
                <strong>Chat:</strong> your latest messages (up to 6) are sent to the AI, unless a safety rule or fixed
                refusal answers first.
              </li>
              <li>
                <strong>Glucose insight:</strong> your readings are sent only when you click &quot;Get AI Analysis&quot;,
                and only if no reading needs a doctor.
              </li>
              <li>Nothing is stored. Safety logs record only which rule fired, never what you typed.</li>
              <li>Page analytics are anonymous: page views and simple step events, with no names, emails or health answers.</li>
            </ul>
          </Expandable>
        </div>
      </section>
    </>
  )
}
