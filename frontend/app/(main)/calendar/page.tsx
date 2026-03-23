import { cookies } from 'next/headers'
import { CalendarView } from '@/components/calendar/CalendarView'

export default async function CalendarPage() {
  const cookieStore = await cookies()
  const isLoggedIn =
    process.env.NODE_ENV === 'development'
      ? true
      : !!cookieStore.get('accessToken')?.value

  return <CalendarView isLoggedIn={isLoggedIn} />
}
