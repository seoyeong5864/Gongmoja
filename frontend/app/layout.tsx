import type { Metadata } from 'next'
import { Noto_Sans_KR } from 'next/font/google'
import { QueryProvider } from '@/components/providers/query-provider'
import { MswProvider } from '@/components/providers/MswProvider'
import './globals.css'

const notoSansKR = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-noto-sans-kr',
})

const notoSansKR = Noto_Sans_KR({
  variable: '--font-noto-sans-kr',
  subsets: ['latin'],
  weight: ['400', '500', '700'],
})

export const metadata: Metadata = {
  title: 'App',
  description: '',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko">
      <body className={`${notoSansKR.variable} font-sans antialiased`}>
        <QueryProvider>
          <MswProvider>{children}</MswProvider>
        </QueryProvider>
      </body>
    </html>
  )
}
