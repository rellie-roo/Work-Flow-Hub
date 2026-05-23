'use client'

import { useState } from 'react'
import { Users, Search, Plus, Star, Phone, Mail, Building, X, Trash2, Edit } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import type { Contact } from '@/lib/types'
import { cn } from '@/lib/utils'

interface ContactsContentProps {
  contacts: Contact[]
  userId: string
}

export function ContactsContent({ contacts: initialContacts, userId }: ContactsContentProps) {
  const [contacts, setContacts] = useState(initialContacts)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    notes: '',
  })
  const router = useRouter()
  const supabase = createClient()

  const filteredContacts = contacts.filter((contact) =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.company?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  async function toggleFavourite(contact: Contact) {
    const { error } = await supabase
      .from('contacts')
      .update({ is_favourite: !contact.is_favourite })
      .eq('id', contact.id)

    if (error) {
      toast.error('Failed to update contact')
      return
    }

    setContacts(contacts.map(c => c.id === contact.id ? { ...c, is_favourite: !c.is_favourite } : c))
    if (selectedContact?.id === contact.id) {
      setSelectedContact({ ...selectedContact, is_favourite: !contact.is_favourite })
    }
    toast.success(contact.is_favourite ? 'Removed from favourites' : 'Added to favourites')
  }

  async function saveContact() {
    if (!formData.name) {
      toast.error('Name is required')
      return
    }

    if (isEditing && selectedContact) {
      const { error } = await supabase
        .from('contacts')
        .update({
          name: formData.name,
          email: formData.email || null,
          phone: formData.phone || null,
          company: formData.company || null,
          notes: formData.notes || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedContact.id)

      if (error) {
        toast.error('Failed to update contact')
        return
      }

      setContacts(contacts.map(c => c.id === selectedContact.id ? { ...c, ...formData } : c))
      setSelectedContact({ ...selectedContact, ...formData })
      toast.success('Contact updated')
    } else {
      const { data, error } = await supabase
        .from('contacts')
        .insert({
          user_id: userId,
          name: formData.name,
          email: formData.email || null,
          phone: formData.phone || null,
          company: formData.company || null,
          notes: formData.notes || null,
        })
        .select()
        .single()

      if (error) {
        toast.error('Failed to add contact')
        return
      }

      setContacts([...contacts, data])
      toast.success('Contact added')
    }

    setIsAdding(false)
    setIsEditing(false)
    setFormData({ name: '', email: '', phone: '', company: '', notes: '' })
    router.refresh()
  }

  async function deleteContact(contact: Contact) {
    const { error } = await supabase
      .from('contacts')
      .delete()
      .eq('id', contact.id)

    if (error) {
      toast.error('Failed to delete contact')
      return
    }

    setContacts(contacts.filter(c => c.id !== contact.id))
    setSelectedContact(null)
    toast.success('Contact deleted')
    router.refresh()
  }

  function openEdit(contact: Contact) {
    setFormData({
      name: contact.name,
      email: contact.email || '',
      phone: contact.phone || '',
      company: contact.company || '',
      notes: contact.notes || '',
    })
    setIsEditing(true)
    setIsAdding(true)
  }

  return (
    <div className="space-y-6 pt-12 lg:pt-0">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Contacts</h1>
          <p className="text-muted-foreground">Manage your professional network</p>
        </div>
        <Button onClick={() => { setIsAdding(true); setIsEditing(false); setFormData({ name: '', email: '', phone: '', company: '', notes: '' }) }} className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Plus className="w-4 h-4 mr-2" />
          Add Contact
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search contacts..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 bg-input border-border"
        />
      </div>

      {/* Contacts Grid */}
      {filteredContacts.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg">No contacts found</p>
          <p className="text-sm mt-1">Add your first contact to get started</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredContacts.map((contact) => (
            <div
              key={contact.id}
              onClick={() => setSelectedContact(contact)}
              className={cn(
                'p-5 rounded-2xl bg-card border border-border hover:border-accent/30 transition-smooth cursor-pointer',
                selectedContact?.id === contact.id && 'border-accent/50 ring-1 ring-accent/20'
              )}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                  <span className="text-accent font-semibold text-lg">
                    {contact.name[0].toUpperCase()}
                  </span>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); toggleFavourite(contact) }}
                  className="p-2 hover:bg-accent/10 rounded-lg transition-smooth"
                >
                  <Star className={cn('w-5 h-5', contact.is_favourite ? 'fill-accent text-accent' : 'text-muted-foreground')} />
                </button>
              </div>
              <h3 className="font-semibold text-foreground mb-1">{contact.name}</h3>
              {contact.company && (
                <p className="text-sm text-muted-foreground flex items-center gap-2 mb-2">
                  <Building className="w-3.5 h-3.5" />
                  {contact.company}
                </p>
              )}
              {contact.email && (
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5" />
                  {contact.email}
                </p>
              )}
              {contact.phone && (
                <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                  <Phone className="w-3.5 h-3.5" />
                  {contact.phone}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Contact Detail Modal */}
      {selectedContact && !isAdding && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-card rounded-2xl border border-border shadow-xl">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center">
                  <span className="text-accent font-semibold text-xl">
                    {selectedContact.name[0].toUpperCase()}
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground">{selectedContact.name}</h3>
                  {selectedContact.company && (
                    <p className="text-muted-foreground">{selectedContact.company}</p>
                  )}
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedContact(null)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="p-6 space-y-4">
              {selectedContact.email && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                    <Mail className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="text-foreground">{selectedContact.email}</p>
                  </div>
                </div>
              )}
              {selectedContact.phone && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                    <Phone className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="text-foreground">{selectedContact.phone}</p>
                  </div>
                </div>
              )}
              {selectedContact.notes && (
                <div className="pt-4 border-t border-border">
                  <p className="text-sm text-muted-foreground mb-2">Notes</p>
                  <p className="text-foreground/90">{selectedContact.notes}</p>
                </div>
              )}
            </div>
            <div className="flex justify-between gap-3 p-6 border-t border-border">
              <Button variant="outline" className="text-destructive hover:bg-destructive/10" onClick={() => deleteContact(selectedContact)}>
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => toggleFavourite(selectedContact)}>
                  <Star className={cn('w-4 h-4 mr-2', selectedContact.is_favourite && 'fill-accent text-accent')} />
                  {selectedContact.is_favourite ? 'Unfavourite' : 'Favourite'}
                </Button>
                <Button onClick={() => openEdit(selectedContact)} className="bg-accent text-accent-foreground hover:bg-accent/90">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Contact Modal */}
      {isAdding && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-card rounded-2xl border border-border shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-lg font-semibold text-foreground">
                {isEditing ? 'Edit Contact' : 'New Contact'}
              </h3>
              <Button variant="ghost" size="sm" onClick={() => { setIsAdding(false); setIsEditing(false) }}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="p-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  placeholder="Contact name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-input border-border"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="email@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="bg-input border-border"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  placeholder="+1 (555) 000-0000"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="bg-input border-border"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company">Company</Label>
                <Input
                  id="company"
                  placeholder="Company name"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="bg-input border-border"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Additional notes..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="bg-input border-border"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 p-4 border-t border-border">
              <Button variant="outline" onClick={() => { setIsAdding(false); setIsEditing(false) }}>Cancel</Button>
              <Button onClick={saveContact} className="bg-accent text-accent-foreground hover:bg-accent/90">
                {isEditing ? 'Save Changes' : 'Add Contact'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
