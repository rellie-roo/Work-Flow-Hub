'use client'

import { Activity, Mail, Users, FileText, LogIn, Settings } from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import type { Activity as ActivityType } from '@/lib/types'

interface ActivityContentProps {
  activities: ActivityType[]
}

const activityIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  email_received: Mail,
  email_sent: Mail,
  contact_added: Users,
  note_created: FileText,
  login: LogIn,
  settings_updated: Settings,
}

const activityColors: Record<string, string> = {
  email_received: 'bg-blue-500/10 text-blue-500',
  email_sent: 'bg-green-500/10 text-green-500',
  contact_added: 'bg-accent/10 text-accent',
  note_created: 'bg-purple-500/10 text-purple-500',
  login: 'bg-cyan-500/10 text-cyan-500',
  settings_updated: 'bg-orange-500/10 text-orange-500',
}

export function ActivityContent({ activities }: ActivityContentProps) {
  // Group activities by date
  const groupedActivities = activities.reduce((groups, activity) => {
    const date = format(new Date(activity.created_at), 'yyyy-MM-dd')
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(activity)
    return groups
  }, {} as Record<string, ActivityType[]>)

  const sortedDates = Object.keys(groupedActivities).sort((a, b) => 
    new Date(b).getTime() - new Date(a).getTime()
  )

  return (
    <div className="space-y-6 pt-12 lg:pt-0">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Activity</h1>
        <p className="text-muted-foreground">Your recent actions and events</p>
      </div>

      {/* Activity Feed */}
      {activities.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <Activity className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg">No activity yet</p>
          <p className="text-sm mt-1">Your actions will appear here as you use the platform</p>
        </div>
      ) : (
        <div className="space-y-8">
          {sortedDates.map((date) => {
            const dateObj = new Date(date)
            const isToday = format(new Date(), 'yyyy-MM-dd') === date
            const isYesterday = format(new Date(Date.now() - 86400000), 'yyyy-MM-dd') === date

            return (
              <div key={date}>
                <h2 className="text-sm font-medium text-muted-foreground mb-4 sticky top-0 bg-background py-2">
                  {isToday ? 'Today' : isYesterday ? 'Yesterday' : format(dateObj, 'EEEE, MMMM d, yyyy')}
                </h2>
                <div className="space-y-3">
                  {groupedActivities[date].map((activity) => {
                    const Icon = activityIcons[activity.type] || Activity
                    const colorClass = activityColors[activity.type] || 'bg-muted text-muted-foreground'

                    return (
                      <div
                        key={activity.id}
                        className="flex items-start gap-4 p-4 rounded-xl bg-card border border-border hover:border-accent/30 transition-smooth"
                      >
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground">{activity.title}</p>
                          {activity.description && (
                            <p className="text-sm text-muted-foreground mt-0.5">{activity.description}</p>
                          )}
                          <p className="text-xs text-muted-foreground mt-2">
                            {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
