import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { QueryProvider } from '@/components/providers/query-provider'
import { MswProvider } from '@/components/providers/MswProvider'
import './globals.css'

const pretendard = localFont({
  src: '../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2',
  variable: '--font-pretendard',
  display: 'swap',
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
        <meta name="theme-color" content="#FFF" />
        <meta name="mobile-web-app-capable" content="yes" />
        <script dangerouslySetInnerHTML={{ __html: `
          window.addEventListener('beforeinstallprompt', function(e) {
            e.preventDefault();
            window.__pwaInstallPrompt = e;
          });
        `}} />
      </head>
      <body className={`${pretendard.variable} antialiased`}>
        <QueryProvider>
          {/* <MswProvider> */}
          {children}
          {/* </MswProvider> */}
        </QueryProvider>
      </body>
    </html>
  )
}
