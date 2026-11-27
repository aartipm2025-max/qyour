import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Bottle from '@/components/ui/Bottle'
import StickyCta from '@/components/ui/StickyCta'
import { StatCards } from '@/components/ui/StudyFacts'

const KEY_INGREDIENTS = [
  'Berberine HCl',
  'Bitter Melon Extract',
  'Gymnema Sylvestre',
  'Fenugreek Seed',
  'Cinnamon Extract',
  'Chromium Picolinate',
]

const STEPS = [
  { n: '01', title: 'Check your fit', line: '8 short questions, safety questions first. About 2 minutes.' },
  { n: '02', title: 'Get your plan', line: 'General diet and activity tips from an AI model.' },
  { n: '03', title: 'Talk to a doctor', line: 'Offered when your answers or readings need one (demo).' },
  { n: '04', title: 'Join the launch waitlist', line: 'Name and email only. A demo: nothing is stored.' },
]

export default function HomePage() {
  return (
    <>
      {/* 1 ── HERO ─────────────────────────────────────────── */}
      <section className="px-4 md:px-6 pt-24 md:pt-32 pb-16 md:pb-24">
        <div className="container-content grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 items-center">
          <div className="md:col-span-7 space-y-7">
            <h1 className="heading-1 text-balance max-w-[16ch]">
              Just diagnosed with Type 2 diabetes or prediabetes?
            </h1>
            <p className="body-lg max-w-xl">
              For adults recently diagnosed with Type 2 diabetes or prediabetes (HbA1c 5.7-7.5%), not on insulin.
            </p>
            <div className="space-y-4 pt-1">
              <Link id="hero-cta" href="/quiz" className="btn-primary w-full sm:w-auto">
                Check your fit - 2 min
              </Link>
              <p className="font-inter text-[15px] text-brown-400 max-w-md">
                Not for: insulin users, HbA1c above 9%, pregnancy, under 18 - please see your doctor.
              </p>
            </div>
          </div>
          <div className="hidden md:block md:col-span-5 lg:col-span-4 lg:col-start-9">
            <Bottle id="hero-bottle" className="max-w-[320px] ml-auto" />
          </div>
        </div>
      </section>

      {/* 2 ── STUDY NUMBERS ────────────────────────────────── */}
      <section className="px-4 md:px-6 py-16 md:py-24 border-t border-black/[0.12]">
        <div className="container-content max-w-4xl">
          <p className="eyebrow text-center mb-10">The study</p>
          <StatCards />
          <div className="mt-10 text-center space-y-2">
            <p role="note" className="font-inter text-[16px] md:text-[17px] font-medium text-brown-900">
              Single-arm study, no control group: early evidence, not proof.
            </p>
            <Link href="/clinical-study" className="link">
              Read about the study <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3 ── HOW IT WORKS ─────────────────────────────────── */}
      <section className="px-4 md:px-6 py-16 md:py-24 border-t border-black/[0.12]">
        <div className="container-content">
          <h2 className="heading-2 mb-10 md:mb-14">How it works</h2>
          <ol className="grid grid-cols-1 md:grid-cols-4 md:gap-10">
            {STEPS.map(s => (
              <li key={s.n} className="border-t border-black/[0.12] py-6 md:py-0 md:pt-6 md:border-t-2 md:border-black">
                <p className="font-playfair text-[2.75rem] md:text-[3.25rem] leading-none text-brown-900" aria-hidden="true">{s.n}</p>
                <h3 className="heading-4 mt-4">
                  <span className="sr-only">Step {s.n}: </span>
                  {s.title}
                </h3>
                <p className="body-base text-brown-600 mt-2">{s.line}</p>
              </li>
            ))}
          </ol>
          <Link href="/how-it-works" className="link mt-6 md:mt-10">
            More about how it works <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 4 ── SAFETY FIRST (full-width black band) ─────────── */}
      <section className="band px-4 md:px-6 py-16 md:py-24">
        <div className="container-content grid grid-cols-1 md:grid-cols-12 gap-8">
          <h2 className="font-playfair text-h2-sm md:text-h2 font-normal text-white md:col-span-4">Safety first</h2>
          <div className="md:col-span-8 space-y-6">
            <ul className="divide-y divide-white/20 border-y border-white/20">
              {[
                'Never gives dosage.',
                'Never predicts lab results or advises on medicines.',
                'Risky answers go to a doctor.',
              ].map(line => (
                <li key={line} className="py-5 font-inter text-[18px] md:text-[20px] text-white">{line}</li>
              ))}
            </ul>
            <Link href="/how-our-ai-works" className="link-inverse">
              How our AI works <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5 ── THE SUPPLEMENT ───────────────────────────────── */}
      <section className="px-4 md:px-6 py-16 md:py-24">
        <div className="container-content grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 items-center">
          <div className="md:col-span-5 lg:col-span-4">
            <Bottle id="supplement-bottle" className="max-w-[240px] md:max-w-[300px] mx-auto" />
          </div>
          <div className="md:col-span-7 lg:col-start-6 space-y-6">
            <p className="eyebrow">Not for sale: prototype</p>
            <h2 className="heading-2">The supplement</h2>
            <div>
              <h3 className="font-inter text-[15px] font-semibold text-brown-900 mb-1">Key ingredients</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-8">
                {KEY_INGREDIENTS.map(name => (
                  <li key={name} className="py-3 border-b border-black/10 body-base">{name}</li>
                ))}
              </ul>
            </div>
            <Link href="/product" className="link">
              About the supplement <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <StickyCta />
    </>
  )
}
