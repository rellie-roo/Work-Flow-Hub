import Link from 'next/link'
import { AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function AuthErrorPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="flex items-center gap-3 justify-center mb-8">
          <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
            <span className="text-gold-gradient font-bold text-xl">W</span>
          </div>
          <span className="text-xl font-semibold text-foreground">Work-Flow Hub</span>
        </div>

        <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
          <AlertCircle className="w-10 h-10 text-destructive" />
        </div>

        <div className="space-y-3">
          <h1 className="text-2xl font-bold text-foreground">Authentication Error</h1>
          <p className="text-muted-foreground">
            Something went wrong during authentication. This could be due to an expired 
            link or an invalid session. Please try again.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Link href="/auth/login">
            <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
              Try Again
            </Button>
          </Link>
          <Link href="/">
            <Button variant="outline" className="w-full border-border hover:bg-secondary">
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
