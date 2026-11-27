export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-cream-50 pt-24 md:pt-28 pb-16 px-4">
      <div className="container-content max-w-3xl mx-auto space-y-10">
        <div className="space-y-3">
          <h1 className="heading-1">Privacy Policy</h1>
          <p className="body-sm text-brown-500">Portfolio prototype (2026)</p>
        </div>
        {[
          {
            title: 'What this prototype does with your information',
            body: 'Your quiz answers, chat messages and (only when you ask for an AI analysis) dashboard readings are sent to an AI model to create a response. Nothing is stored.',
          },
          {
            title: 'Forms',
            body: 'The waitlist and doctor-booking forms are demos. Nothing you enter is sent or stored.',
          },
          {
            title: 'Analytics',
            body: 'Anonymous page analytics only: page views and simple step events (for example, that a quiz was started). No names, emails or health answers are included.',
          },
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
