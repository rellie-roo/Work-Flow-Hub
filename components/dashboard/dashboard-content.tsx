'use client'

import { Mail, Users, Star, FileText, Clock, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import type { Profile, Email, Activity } from '@/lib/types'

interface DashboardContentProps {
  profile: Profile | null
  emails: Email[]
  contactsCount: number
  favouritesCount: number
  notesCount: number
  activities: Activity[]
}

export function DashboardContent({
  profile,
  emails,
  contactsCount,
  favouritesCount,
  notesCount,
  activities,
}: DashboardContentProps) {
  const greeting = getGreeting()
  const userName = profile?.full_name || profile?.email?.split('@')[0] || 'there'

  return (
    <div className="space-y-8 pt-12 lg:pt-0">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">
          {greeting}, <span className="text-gold-gradient">{userName}</span>
        </h1>
        <p className="text-muted-foreground">
          {"Here's what's happening with your communications today."}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Mail}
          label="Emails"
          value={emails.length}
          href="/dashboard/emails"
        />
        <StatCard
          icon={Users}
          label="Contacts"
          value={contactsCount}
          href="/dashboard/contacts"
        />
        <StatCard
          icon={Star}
          label="Favourites"
          value={favouritesCount}
          href="/dashboard/favourites"
          highlight
        />
        <StatCard
          icon={FileText}
          label="Notes"
          value={notesCount}
          href="/dashboard/notes"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Emails */}
        <div className="lg:col-span-2 rounded-2xl bg-card border border-border p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-foreground">Recent Emails</h2>
            <Link
              href="/dashboard/emails"
              className="text-sm text-accent hover:underline flex items-center gap-1"
            >
              View all <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          {emails.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Mail className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No emails yet</p>
              <p className="text-sm mt-1">Your inbox is empty</p>
            </div>
          ) : (
            <div className="space-y-3">
              {emails.map((email) => (
                <div
                  key={email.id}
                  className="flex items-start gap-4 p-4 rounded-xl bg-secondary/30 hover:bg-secondary/50 transition-smooth"
                >
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-accent font-medium">
                      {email.from_name?.[0] || email.from_email[0].toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-foreground truncate">
                        {email.from_name || email.from_email}
                      </p>
                      <span className="text-xs text-muted-foreground flex-shrink-0">
                        {formatDistanceToNow(new Date(email.received_at), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-sm text-foreground/80 truncate">{email.subject}</p>
                    <p className="text-sm text-muted-foreground truncate mt-1">
                      {email.body?.slice(0, 100) || 'No content'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Activity Feed */}
        <div className="rounded-2xl bg-card border border-border p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-foreground">Recent Activity</h2>
            <Link
              href="/dashboard/activity"
              className="text-sm text-accent hover:underline flex items-center gap-1"
            >
              View all <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          {activities.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No activity yet</p>
              <p className="text-sm mt-1">Your actions will appear here</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-foreground">{activity.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  href,
  highlight = false,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: number
  href: string
  highlight?: boolean
}) {
  return (
    <Link
      href={href}
      className={`group p-5 rounded-2xl border transition-smooth ${
        highlight
          ? 'bg-accent/10 border-accent/30 hover:border-accent/50'
          : 'bg-card border-border hover:border-accent/30'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <Icon className={`w-5 h-5 ${highlight ? 'text-accent' : 'text-muted-foreground'}`} />
        <ArrowUpRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-smooth" />
      </div>
      <p className={`text-2xl font-bold ${highlight ? 'text-accent' : 'text-foreground'}`}>
        {value}
      </p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </Link>
  )
}

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}
