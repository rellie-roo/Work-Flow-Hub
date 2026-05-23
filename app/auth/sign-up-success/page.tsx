import Link from 'next/link'
import { Mail, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="flex items-center gap-3 justify-center mb-8">
          <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
            <span className="text-gold-gradient font-bold text-xl">W</span>
          </div>
          <span className="text-xl font-semibold text-foreground">Work-Flow Hub</span>
        </div>

        <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
          <CheckCircle className="w-10 h-10 text-accent" />
        </div>

        <div className="space-y-3">
          <h1 className="text-2xl font-bold text-foreground">Check your email</h1>
          <p className="text-muted-foreground">
            {"We've sent you a confirmation link to verify your email address. 
            Please check your inbox and click the link to complete your registration."}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-secondary/50 border border-border flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
            <Mail className="w-5 h-5 text-accent" />
          </div>
          <p className="text-sm text-muted-foreground text-left">
            {"Didn't receive the email? Check your spam folder or try signing up again."}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Link href="/auth/login">
            <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
              Return to Sign In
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
