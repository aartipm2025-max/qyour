import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import { Playfair_Display, Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import FloatingChat from '@/components/chat/FloatingChat'
import { Toaster } from '@/components/ui/Toaster'

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'QYOUR | Portfolio prototype (2026)',
    template: '%s | QYOUR',
  },
  description:
    'Portfolio prototype (2026) of an AI-guided path for adults recently diagnosed with Type 2 diabetes or prediabetes. QYOUR never launched; nothing is for sale. Not medical advice.',
  keywords: ['portfolio prototype', 'Type 2 diabetes', 'prediabetes', 'QYOUR'],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'QYOUR',
  },
}

export const viewport: Viewport = {
  themeColor: '#FFFFFF',
}

// Umami Cloud (anonymous, cookieless page analytics). Loads only when the website ID is set.
const UMAMI_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <body>
        <Navbar />
        {/* Extra top space for the prototype banner that sits above the fixed nav */}
        <main className="pt-12 sm:pt-8">{children}</main>
        <Footer />
        <FloatingChat />
        <Toaster />
        {UMAMI_ID && (
          <Script
            src="https://cloud.umami.is/script.js"
            data-website-id={UMAMI_ID}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  )
}
