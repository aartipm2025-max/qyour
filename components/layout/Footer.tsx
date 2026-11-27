import Link from 'next/link'

const footerLinks = {
  Explore: [
    { label: 'How It Works',     href: '/how-it-works' },
    { label: 'Key Ingredients',  href: '/product#ingredients' },
    { label: 'Clinical Study',   href: '/clinical-study' },
    { label: 'How Our AI Works', href: '/how-our-ai-works' },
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
    <footer className="bg-white border-t border-gray-100">
      <div className="container-content px-4 md:px-6 pt-16 pb-24 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand column */}
          <div className="lg:col-span-2 space-y-4">
            <p className="font-playfair text-2xl font-medium text-brown-900 tracking-wider">QYOUR</p>
            <p className="font-inter text-sm text-brown-600 leading-relaxed max-w-xs">
              A 2026 portfolio prototype for adults recently diagnosed with Type 2 diabetes or prediabetes.
              QYOUR never launched; nothing is for sale.
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="font-inter text-xs font-semibold tracking-widest uppercase text-brown-400 mb-4">
                {heading}
              </h3>
              <ul className="space-y-2.5">
                {links.map(link => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="font-inter text-sm text-brown-700 hover:text-sand-700 transition-colors duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-100 mt-12 pt-8">
          <p className="font-inter text-xs text-taupe-600">
            © {new Date().getFullYear()} QYOUR. Portfolio prototype.
          </p>
        </div>

        <p className="mt-6 font-inter text-xs text-taupe-600 leading-relaxed max-w-2xl">
          Disclaimer: QYOUR is a dietary supplement, not a medicine. Results may vary.
          Always consult your physician before starting any supplement, especially if you are on medication.
          Not intended to diagnose, treat, cure, or prevent any disease.
        </p>
      </div>
    </footer>
  )
}
