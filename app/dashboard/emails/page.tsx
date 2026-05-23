import { createClient } from '@/lib/supabase/server'
import { EmailsContent } from '@/components/dashboard/emails-content'

export default async function EmailsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: emails } = await supabase
    .from('emails')
    .select('*')
    .eq('user_id', user?.id)
    .order('received_at', { ascending: false })

  return <EmailsContent emails={emails || []} userId={user?.id || ''} />
}
