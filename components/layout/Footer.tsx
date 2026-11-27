import Link from 'next/link'

const footerLinks = {
  Explore: [
    { label: 'How It Works',           href: '/how-it-works' },
    { label: 'Key Ingredients',        href: '/product#ingredients' },
    { label: 'Clinical Study',         href: '/clinical-study' },
    { label: 'How Our AI Works',       href: '/how-our-ai-works' },
    { label: 'Glucose tracker (demo)', href: '/dashboard' },
  ],
  Support: [
    { label: 'FAQ',     href: '/faq' },
    { label: 'Contact', href: '/contact' },
  ],
  About: [
    { label: 'About QYOUR',    href: '/about' },
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Use',   href: '/terms' },
  ],
}

export default function Footer() {
  return (
    <footer className="bg-white border-t border-black/[0.12]">
      {/* Extra bottom space on phones so the chat launcher never sits over the last lines */}
      <div className="container-content px-4 md:px-6 pt-16 pb-40 md:pt-20 md:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 md:gap-12">
          {/* Brand column */}
          <div className="lg:col-span-2 space-y-4">
            <p className="font-playfair text-xl font-normal text-brown-900 tracking-[0.18em]">QYOUR</p>
            <p className="font-inter text-[15px] text-brown-600 leading-relaxed max-w-xs">
              A 2026 portfolio prototype for adults recently diagnosed with Type 2 diabetes or prediabetes.
              QYOUR never launched; nothing is for sale.
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="eyebrow mb-2">{heading}</h3>
              <ul>
                {links.map(link => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center min-h-[44px] font-inter text-[15px] text-brown-800 hover:underline underline-offset-[6px] decoration-1"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-black/[0.12] mt-12 pt-8">
          <p className="font-inter text-[13px] text-brown-400">
            © {new Date().getFullYear()} QYOUR. Portfolio prototype.
          </p>
        </div>

        <p className="mt-6 font-inter text-[13px] text-brown-400 leading-relaxed max-w-2xl">
          Disclaimer: QYOUR is a dietary supplement, not a medicine. Results may vary.
          Always consult your physician before starting any supplement, especially if you are on medication.
          Not intended to diagnose, treat, cure, or prevent any disease.
        </p>
      </div>
    </footer>
  )
}
