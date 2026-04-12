import type { Metadata } from 'next'
import { JetBrains_Mono } from 'next/font/google'
import './globals.css'

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'EchoSense // RF-Tactical v3.0.0',
  description: 'ML-powered RF battlefield signal intelligence platform. Real-time spectrum analysis, threat detection, and SIGINT visualization.',
  keywords: ['RF analysis', 'signal intelligence', 'SIGINT', 'machine learning', 'threat detection', 'cybersecurity'],
  authors: [{ name: 'Rashi Technologies' }],
  openGraph: {
    title: 'EchoSense // RF-Tactical v3.0.0',
    description: 'Real-time RF spectrum analysis with ML-powered threat detection',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={`${jetbrains.variable} font-mono antialiased`}
        style={{ background: '#040604', color: '#dffedd', overflow: 'hidden', width: '100%', height: '100%' }}
      >
        {children}
      </body>
    </html>
  )
}
