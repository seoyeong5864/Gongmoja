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

export const metadata: Metadata = {
  title: '공모자',
  description: '공모주 일정 및 알림 서비스',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: '공모자',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko">
      <head>
        <meta name="theme-color" content="#3b82f6" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className={`${notoSansKR.variable} font-sans antialiased`}>
        <QueryProvider>
          {/* <MswProvider> */}
          {children}
          {/* </MswProvider> */}
        </QueryProvider>
      </body>
    </html>
  )
}
