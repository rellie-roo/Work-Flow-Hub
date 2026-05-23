import { createClient } from '@/lib/supabase/server'
import { SettingsContent } from '@/components/dashboard/settings-content'

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user?.id)
    .single()

  return <SettingsContent profile={profile} userEmail={user?.email || ''} />
}
