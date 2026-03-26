import { cookies } from 'next/headers'
import { Header } from '@/components/layout/Header'
import { BottomNav } from '@/components/layout/BottomNav'
import { FcmProvider } from '@/components/providers/FcmProvider'

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies()
  const isLoggedIn = !!cookieStore.get('SESSION_TOKEN')?.value

  return (
    <FcmProvider>
      <div className="flex min-h-screen justify-center bg-gray-200">
        <div className="flex h-screen w-full max-w-[430px] flex-col bg-gray-50 shadow-xl">
          <Header isLoggedIn={isLoggedIn} />
          <main className="scrollbar-hide flex-1 overflow-y-auto">{children}</main>
          <BottomNav />
        </div>
      </div>
    </FcmProvider>
  )
}
