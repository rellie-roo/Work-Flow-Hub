import { createClient } from '@/lib/supabase/server'
import { ContactsContent } from '@/components/dashboard/contacts-content'

export default async function ContactsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: contacts } = await supabase
    .from('contacts')
    .select('*')
    .eq('user_id', user?.id)
    .order('name', { ascending: true })

  return <ContactsContent contacts={contacts || []} userId={user?.id || ''} />
}
