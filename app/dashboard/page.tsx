import { createClient } from '@/lib/supabase/server'
import { DashboardContent } from '@/components/dashboard/dashboard-content'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Fetch profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user?.id)
    .single()

  // Fetch recent emails
  const { data: emails } = await supabase
    .from('emails')
    .select('*')
    .eq('user_id', user?.id)
    .order('received_at', { ascending: false })
    .limit(5)

  // Fetch contacts count
  const { count: contactsCount } = await supabase
    .from('contacts')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user?.id)

  // Fetch favourites count
  const { count: favouritesCount } = await supabase
    .from('contacts')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user?.id)
    .eq('is_favourite', true)

  // Fetch notes count
  const { count: notesCount } = await supabase
    .from('notes')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user?.id)

  // Fetch recent activities
  const { data: activities } = await supabase
    .from('activities')
    .select('*')
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false })
    .limit(10)

  return (
    <DashboardContent
      profile={profile}
      emails={emails || []}
      contactsCount={contactsCount || 0}
      favouritesCount={favouritesCount || 0}
      notesCount={notesCount || 0}
      activities={activities || []}
    />
  )
}
