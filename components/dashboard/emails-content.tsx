'use client'

import { useState } from 'react'
import { Mail, Star, Inbox, Send, Trash2, Archive, Search, Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatDistanceToNow } from 'date-fns'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import type { Email } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface EmailsContentProps {
  emails: Email[]
  userId: string
}

const folders = [
  { id: 'inbox', label: 'Inbox', icon: Inbox },
  { id: 'sent', label: 'Sent', icon: Send },
  { id: 'starred', label: 'Starred', icon: Star },
  { id: 'trash', label: 'Trash', icon: Trash2 },
  { id: 'archived', label: 'Archived', icon: Archive },
]

export function EmailsContent({ emails: initialEmails, userId }: EmailsContentProps) {
  const [emails, setEmails] = useState(initialEmails)
  const [selectedFolder, setSelectedFolder] = useState('inbox')
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [isComposing, setIsComposing] = useState(false)
  const [composeData, setComposeData] = useState({ to: '', subject: '', body: '' })
  const router = useRouter()
  const supabase = createClient()

  const filteredEmails = emails.filter((email) => {
    const matchesFolder = 
      selectedFolder === 'starred' ? email.is_starred :
      selectedFolder === 'archived' ? email.is_archived :
      email.folder === selectedFolder

    const matchesSearch = 
      email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.from_email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.from_name?.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesFolder && matchesSearch
  })

  async function toggleStar(email: Email) {
    const { error } = await supabase
      .from('emails')
      .update({ is_starred: !email.is_starred })
      .eq('id', email.id)

    if (error) {
      toast.error('Failed to update email')
      return
    }

    setEmails(emails.map(e => e.id === email.id ? { ...e, is_starred: !e.is_starred } : e))
    toast.success(email.is_starred ? 'Removed from starred' : 'Added to starred')
  }

  async function archiveEmail(email: Email) {
    const { error } = await supabase
      .from('emails')
      .update({ is_archived: !email.is_archived })
      .eq('id', email.id)

    if (error) {
      toast.error('Failed to archive email')
      return
    }

    setEmails(emails.map(e => e.id === email.id ? { ...e, is_archived: !e.is_archived } : e))
    setSelectedEmail(null)
    toast.success(email.is_archived ? 'Unarchived' : 'Archived')
  }

  async function deleteEmail(email: Email) {
    const { error } = await supabase
      .from('emails')
      .update({ folder: 'trash' })
      .eq('id', email.id)

    if (error) {
      toast.error('Failed to delete email')
      return
    }

    setEmails(emails.map(e => e.id === email.id ? { ...e, folder: 'trash' } : e))
    setSelectedEmail(null)
    toast.success('Moved to trash')
  }

  async function sendEmail() {
    if (!composeData.to || !composeData.subject) {
      toast.error('Please fill in all required fields')
      return
    }

    const { error } = await supabase.from('emails').insert({
      user_id: userId,
      from_email: 'you@workflow.hub',
      from_name: 'You',
      to_email: composeData.to,
      subject: composeData.subject,
      body: composeData.body,
      folder: 'sent',
      is_read: true,
    })

    if (error) {
      toast.error('Failed to send email')
      return
    }

    setIsComposing(false)
    setComposeData({ to: '', subject: '', body: '' })
    router.refresh()
    toast.success('Email sent!')
  }

  return (
    <div className="space-y-6 pt-12 lg:pt-0">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Email Hub</h1>
          <p className="text-muted-foreground">Manage your communications</p>
        </div>
        <Button onClick={() => setIsComposing(true)} className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Plus className="w-4 h-4 mr-2" />
          Compose
        </Button>
      </div>

      {/* Main Layout */}
      <div className="flex gap-6 min-h-[calc(100vh-200px)]">
        {/* Folders Sidebar */}
        <div className="w-48 flex-shrink-0 space-y-1">
          {folders.map((folder) => (
            <button
              key={folder.id}
              onClick={() => { setSelectedFolder(folder.id); setSelectedEmail(null) }}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-smooth text-left',
                selectedFolder === folder.id
                  ? 'bg-accent/10 text-accent'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              )}
            >
              <folder.icon className="w-4 h-4" />
              <span className="text-sm font-medium">{folder.label}</span>
            </button>
          ))}
        </div>

        {/* Email List */}
        <div className="w-80 flex-shrink-0 rounded-2xl bg-card border border-border overflow-hidden flex flex-col">
          <div className="p-4 border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search emails..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-input border-border"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filteredEmails.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6">
                <Mail className="w-12 h-12 mb-4 opacity-50" />
                <p>No emails found</p>
              </div>
            ) : (
              filteredEmails.map((email) => (
                <button
                  key={email.id}
                  onClick={() => setSelectedEmail(email)}
                  className={cn(
                    'w-full p-4 text-left border-b border-border hover:bg-secondary/50 transition-smooth',
                    selectedEmail?.id === email.id && 'bg-secondary/50',
                    !email.is_read && 'bg-accent/5'
                  )}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={cn('font-medium text-sm truncate', !email.is_read && 'text-foreground')}>
                      {email.from_name || email.from_email}
                    </span>
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleStar(email) }}
                      className="p-1 hover:bg-accent/10 rounded"
                    >
                      <Star className={cn('w-4 h-4', email.is_starred ? 'fill-accent text-accent' : 'text-muted-foreground')} />
                    </button>
                  </div>
                  <p className="text-sm text-foreground/80 truncate">{email.subject}</p>
                  <p className="text-xs text-muted-foreground truncate mt-1">{email.body?.slice(0, 60)}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {formatDistanceToNow(new Date(email.received_at), { addSuffix: true })}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Email Detail */}
        <div className="flex-1 rounded-2xl bg-card border border-border overflow-hidden">
          {selectedEmail ? (
            <div className="h-full flex flex-col">
              <div className="p-6 border-b border-border">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-foreground mb-2">{selectedEmail.subject}</h2>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                        <span className="text-accent font-medium">
                          {selectedEmail.from_name?.[0] || selectedEmail.from_email[0].toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{selectedEmail.from_name || selectedEmail.from_email}</p>
                        <p className="text-sm text-muted-foreground">{selectedEmail.from_email}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => toggleStar(selectedEmail)}>
                      <Star className={cn('w-4 h-4', selectedEmail.is_starred ? 'fill-accent text-accent' : '')} />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => archiveEmail(selectedEmail)}>
                      <Archive className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => deleteEmail(selectedEmail)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </div>
              <div className="flex-1 p-6 overflow-y-auto">
                <p className="text-foreground/90 whitespace-pre-wrap leading-relaxed">
                  {selectedEmail.body || 'No content'}
                </p>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
              <Mail className="w-16 h-16 mb-4 opacity-50" />
              <p className="text-lg">Select an email to read</p>
            </div>
          )}
        </div>
      </div>

      {/* Compose Modal */}
      {isComposing && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-card rounded-2xl border border-border shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-lg font-semibold text-foreground">New Email</h3>
              <Button variant="ghost" size="sm" onClick={() => setIsComposing(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="p-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="to">To</Label>
                <Input
                  id="to"
                  placeholder="recipient@example.com"
                  value={composeData.to}
                  onChange={(e) => setComposeData({ ...composeData, to: e.target.value })}
                  className="bg-input border-border"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  placeholder="Email subject"
                  value={composeData.subject}
                  onChange={(e) => setComposeData({ ...composeData, subject: e.target.value })}
                  className="bg-input border-border"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="body">Message</Label>
                <Textarea
                  id="body"
                  placeholder="Write your message..."
                  value={composeData.body}
                  onChange={(e) => setComposeData({ ...composeData, body: e.target.value })}
                  className="bg-input border-border min-h-[200px]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 p-4 border-t border-border">
              <Button variant="outline" onClick={() => setIsComposing(false)}>Cancel</Button>
              <Button onClick={sendEmail} className="bg-accent text-accent-foreground hover:bg-accent/90">
                Send Email
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
