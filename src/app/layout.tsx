import Providers from '@/providers'
import { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/sooner'
import { ClerkProvider } from '@clerk/nextjs'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin']
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin']
})

export const metadata: Metadata = {
  title: 'LingoDeutsch – Learn German with AI',
  description: 'LingoDeutsch is your smart German language assistant powered by AI. Practice vocabulary with ease.',
  keywords: [
    'Learn German',
    'German language app',
    'AI language tutor',
    'Deutsch learning',
    'LingoDeutsch',
    'German vocabulary',
    'language learning assistant'
  ],
  openGraph: {
    title: 'LingoDeutsch – Learn German with AI',
    description: 'AI-powered German language assistant to boost your vocabulary, speaking, and grammar skills.',
    url: 'https://yourdomain.com', // replace with your app's URL
    siteName: 'LingoDeutsch',
    images: [
      {
        url: 'https://yourdomain.com/path-to-logo.png', // replace with actual hosted logo URL
        width: 800,
        height: 800,
        alt: 'LingoDeutsch Logo'
      }
    ],
    locale: 'en_US',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LingoDeutsch - Learn German with AI',
    description: 'Master the German language with an AI tutor by your side. LingoDeutsch makes learning fast and fun.',
    images: ['https://yourdomain.com/path-to-logo.png'], // same as above
    creator: '@yourtwitterhandle' // optional
  }
}

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ClerkProvider>
          <Providers>
            <div>{children}</div>
            <Toaster />
          </Providers>
        </ClerkProvider>
      </body>
    </html>
  )
}
