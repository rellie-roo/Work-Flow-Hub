'use client'

import { Star, Users, Mail, Building, Phone } from 'lucide-react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import type { Contact, Email } from '@/lib/types'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface FavouritesContentProps {
  contacts: Contact[]
  emails: Email[]
}

export function FavouritesContent({ contacts, emails }: FavouritesContentProps) {
  return (
    <div className="space-y-6 pt-12 lg:pt-0">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-3">
          <Star className="w-7 h-7 text-accent fill-accent" />
          Favourites
        </h1>
        <p className="text-muted-foreground mt-1">Your starred contacts and emails</p>
      </div>

      <Tabs defaultValue="contacts" className="space-y-6">
        <TabsList className="bg-secondary/50 border border-border">
          <TabsTrigger value="contacts" className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
            <Users className="w-4 h-4 mr-2" />
            Contacts ({contacts.length})
          </TabsTrigger>
          <TabsTrigger value="emails" className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
            <Mail className="w-4 h-4 mr-2" />
            Emails ({emails.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="contacts" className="space-y-4">
          {contacts.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">No favourite contacts</p>
              <p className="text-sm mt-1">
                Star contacts from the{' '}
                <Link href="/dashboard/contacts" className="text-accent hover:underline">
                  Contacts page
                </Link>
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {contacts.map((contact) => (
                <div
                  key={contact.id}
                  className="p-5 rounded-2xl bg-card border border-accent/30 hover:border-accent/50 transition-smooth glow-gold"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
                      <span className="text-accent font-semibold text-lg">
                        {contact.name[0].toUpperCase()}
                      </span>
                    </div>
                    <Star className="w-5 h-5 fill-accent text-accent" />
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
        </TabsContent>

        <TabsContent value="emails" className="space-y-4">
          {emails.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <Mail className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">No starred emails</p>
              <p className="text-sm mt-1">
                Star emails from the{' '}
                <Link href="/dashboard/emails" className="text-accent hover:underline">
                  Email Hub
                </Link>
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {emails.map((email) => (
                <div
                  key={email.id}
                  className="flex items-start gap-4 p-5 rounded-2xl bg-card border border-accent/30 hover:border-accent/50 transition-smooth glow-gold"
                >
                  <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-accent font-medium">
                      {email.from_name?.[0] || email.from_email[0].toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="font-medium text-foreground truncate">
                        {email.from_name || email.from_email}
                      </p>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Star className="w-4 h-4 fill-accent text-accent" />
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(email.received_at), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                    <p className="text-foreground/80 truncate">{email.subject}</p>
                    <p className="text-sm text-muted-foreground truncate mt-1">
                      {email.body?.slice(0, 120) || 'No content'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
