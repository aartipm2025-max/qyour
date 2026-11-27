import { Mail } from 'lucide-react'

const EMAIL = 'aartipm2025@gmail.com'

export default function ContactPage() {
  return (
    <section className="pt-24 md:pt-28 pb-16 bg-gradient-hero px-4 min-h-[60vh]">
      <div className="container-content max-w-2xl mx-auto text-center space-y-6">
        <h1 className="heading-1">Contact</h1>
        <p className="body-lg">This is a portfolio prototype.</p>
        <a
          href={`mailto:${EMAIL}`}
          className="inline-flex items-center gap-2 body-lg text-brown-900 underline underline-offset-4 hover:text-sand-600 break-all"
        >
          <Mail size={18} className="shrink-0" /> {EMAIL}
        </a>
      </div>
    </section>
  )
}
