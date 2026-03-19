import { BottomNav } from '@/components/layout/BottomNav'

export default function DetailLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen justify-center bg-gray-200">
      <div className="flex h-screen w-full max-w-[430px] flex-col bg-gray-50 shadow-xl">
        {children}
        <BottomNav />
      </div>
    </div>
  )
}
