import { createClient } from '@/lib/supabase/server'
import { FavouritesContent } from '@/components/dashboard/favourites-content'

export default async function FavouritesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: contacts } = await supabase
    .from('contacts')
    .select('*')
    .eq('user_id', user?.id)
    .eq('is_favourite', true)
    .order('name', { ascending: true })

  const { data: emails } = await supabase
    .from('emails')
    .select('*')
    .eq('user_id', user?.id)
    .eq('is_starred', true)
    .order('received_at', { ascending: false })

  return <FavouritesContent contacts={contacts || []} emails={emails || []} />
}
