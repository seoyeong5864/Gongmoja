import { cookies } from 'next/headers'
import { SettingsView } from '@/components/settings/SettingsView'

export default async function SettingsPage() {
  const cookieStore = await cookies()
  const isLoggedIn = !!cookieStore.get('SESSION_TOKEN')?.value

  return <SettingsView isLoggedIn={isLoggedIn} />
}
