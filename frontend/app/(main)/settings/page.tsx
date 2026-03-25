import { cookies } from 'next/headers'
import { SettingsView } from '@/components/settings/SettingsView'

export default async function SettingsPage() {
  const cookieStore = await cookies()
  const isLoggedIn =
    process.env.NODE_ENV === 'development' ? true : !!cookieStore.get('SESSION_TOKEN')?.value

  return <SettingsView isLoggedIn={isLoggedIn} />
}
