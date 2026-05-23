export interface Profile {
  id: string
  email: string | null
  full_name: string | null
  avatar_url: string | null
  theme: string
  created_at: string
  updated_at: string
}

export interface Contact {
  id: string
  user_id: string
  name: string
  email: string | null
  phone: string | null
  company: string | null
  notes: string | null
  avatar_url: string | null
  is_favourite: boolean
  created_at: string
  updated_at: string
}

export interface Email {
  id: string
  user_id: string
  from_email: string
  from_name: string | null
  to_email: string
  subject: string
  body: string | null
  is_read: boolean
  is_starred: boolean
  is_archived: boolean
  folder: 'inbox' | 'sent' | 'drafts' | 'trash' | 'spam'
  received_at: string
  created_at: string
}

export interface Note {
  id: string
  user_id: string
  title: string
  content: string | null
  color: string
  is_pinned: boolean
  created_at: string
  updated_at: string
}

export interface Activity {
  id: string
  user_id: string
  type: 'email_received' | 'email_sent' | 'contact_added' | 'note_created' | 'login' | 'settings_updated'
  title: string
  description: string | null
  metadata: Record<string, unknown> | null
  created_at: string
}

export type NavItem = {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: number
}
