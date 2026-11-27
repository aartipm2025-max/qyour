export default function TermsPage() {
  return (
    <div className="min-h-screen bg-cream-50 pt-24 md:pt-28 pb-16 px-4">
      <div className="container-content max-w-3xl mx-auto space-y-10">
        <div className="space-y-3">
          <h1 className="heading-1">Terms of Use</h1>
          <p className="body-sm text-brown-500">Portfolio prototype (2026)</p>
        </div>
        {[
          { title: 'Prototype notice', body: 'This website is a 2026 portfolio prototype. QYOUR never launched; nothing is for sale.' },
          { title: 'Medical Disclaimer', body: 'The information on this website is for educational purposes only and is not medical advice. QYOUR is not intended to diagnose, treat, cure, or prevent any disease. Individual results may vary. Always consult your physician.' },
        ].map(section => (
          <div key={section.title} className="card space-y-3 p-5 md:p-8">
            <h2 className="heading-4">{section.title}</h2>
            <p className="body-base text-brown-700">{section.body}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
