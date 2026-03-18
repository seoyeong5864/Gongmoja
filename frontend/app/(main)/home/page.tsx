import { cookies } from 'next/headers'
import { MyPortfolio } from '@/components/portfolio/MyPortfolio'
import { IpoCardList } from '@/components/ipo/IpoCardList'

export default async function HomePage() {
  const cookieStore = await cookies()
  const isLoggedIn =
    process.env.NODE_ENV === 'development'
      ? true
      : !!cookieStore.get('accessToken')?.value

  return (
    <div className="flex flex-col gap-2 pb-4">
      <MyPortfolio isLoggedIn={isLoggedIn} />
      <IpoCardList isLoggedIn={isLoggedIn} />
    </div>
  )
}
