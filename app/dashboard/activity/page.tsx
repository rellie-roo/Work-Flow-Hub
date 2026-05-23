import { createClient } from '@/lib/supabase/server'
import { ActivityContent } from '@/components/dashboard/activity-content'

export default async function ActivityPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: activities } = await supabase
    .from('activities')
    .select('*')
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false })
    .limit(50)

  return <ActivityContent activities={activities || []} />
}
