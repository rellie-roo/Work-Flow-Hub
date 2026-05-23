import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Mail, Users, FileText, Star, Activity, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="Work-Flow Hub"
              width={48}
              height={48}
              className="h-12 w-auto"
            />
          </Link>
          <nav className="hidden md:flex items-center gap-8">
            <Link href="#features" className="text-muted-foreground hover:text-foreground transition-smooth">
              Features
            </Link>
            <Link href="#about" className="text-muted-foreground hover:text-foreground transition-smooth">
              About
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
                Sign In
              </Button>
            </Link>
            <Link href="/auth/sign-up">
              <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 border border-border mb-8">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-sm text-muted-foreground">Premium Communication Platform</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-foreground mb-6 leading-tight text-balance">
            Your Unified
            <span className="text-gold-gradient"> Command Center</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-12 text-pretty">
            Streamline your communications, manage contacts, and boost productivity with our 
            sophisticated all-in-one platform designed for professionals.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth/sign-up">
              <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 px-8 py-6 text-lg">
                Start Free Trial
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline" className="px-8 py-6 text-lg border-border hover:bg-secondary">
                Explore Features
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Everything You Need
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A comprehensive suite of tools designed to enhance your workflow and communication.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon={Mail}
              title="Email Hub"
              description="Unified inbox with smart filtering, starring, and organization to manage all your communications efficiently."
            />
            <FeatureCard
              icon={Users}
              title="Contacts Management"
              description="Keep your professional network organized with detailed contact profiles and quick access to favorites."
            />
            <FeatureCard
              icon={Star}
              title="Favourites"
              description="Quick access to your most important contacts and emails with elegant gold-accented highlights."
            />
            <FeatureCard
              icon={FileText}
              title="Notes & Workflow"
              description="Capture ideas, create to-do lists, and organize your thoughts with a beautiful note-taking system."
            />
            <FeatureCard
              icon={Activity}
              title="Activity Feed"
              description="Stay informed with a real-time feed of all your communications and platform activities."
            />
            <FeatureCard
              icon={Shield}
              title="Secure & Private"
              description="Enterprise-grade security with end-to-end encryption and comprehensive privacy controls."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="rounded-3xl bg-gradient-to-br from-secondary to-card p-12 text-center border border-border glow-gold">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Ready to Transform Your Workflow?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Join thousands of professionals who have elevated their productivity with Work-Flow Hub.
            </p>
            <Link href="/auth/sign-up">
              <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 px-8 py-6 text-lg">
                Get Started Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-border">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="Work-Flow Hub"
              width={40}
              height={40}
              className="h-10 w-auto"
            />
          </div>
          <p className="text-muted-foreground text-sm">
            2024 Work-Flow Hub. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({ 
  icon: Icon, 
  title, 
  description 
}: { 
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string 
}) {
  return (
    <div className="group p-6 rounded-2xl bg-card border border-border hover:border-accent/50 transition-smooth">
      <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-smooth">
        <Icon className="w-6 h-6 text-accent" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
    </div>
  )
}
