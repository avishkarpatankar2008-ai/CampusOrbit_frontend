'use client'

import Link from 'next/link'
import { ArrowRight, Package, Shield, Users, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ThemeToggle } from '@/components/theme-toggle'
import { useAuth } from '@/lib/auth-context'

const features = [
  {
    icon: Package,
    title: 'Easy Listing',
    description: 'List your items in minutes with our simple and intuitive interface.',
  },
  {
    icon: Shield,
    title: 'Trust System',
    description: 'Our trust score system helps you find reliable borrowers and lenders.',
  },
  {
    icon: Users,
    title: 'Campus Community',
    description: 'Connect with fellow students and share resources within your campus.',
  },
  {
    icon: Zap,
    title: 'Quick Bookings',
    description: 'Book items instantly with our streamlined booking process.',
  },
]

export default function LandingPage() {
  const { isAuthenticated, isLoading } = useAuth()

  return (
    <div className="min-h-screen flex flex-col page-enter">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary btn-glow">
              <span className="text-lg font-bold text-primary-foreground">C</span>
            </div>
            <span className="text-xl font-bold">CampusOrbit</span>
          </Link>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            {!isLoading && (
              <>
                {isAuthenticated ? (
                  <Button asChild className="btn-glow">
                    <Link href="/dashboard">
                      Dashboard
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                ) : (
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" asChild>
                      <Link href="/login">Log in</Link>
                    </Button>
                    <Button asChild className="btn-glow">
                      <Link href="/register">Sign up</Link>
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="container mx-auto px-4 py-20 md:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-4 text-sm font-medium text-muted-foreground">
              सामायिक करा, जपा आणि वाढवा
            </p>
            <h1 className="text-balance text-4xl font-bold tracking-tight md:text-6xl">
              Share and Rent Items Within Your{' '}
              <span className="text-primary">Campus Community</span>
            </h1>
            <p className="mt-6 text-pretty text-lg text-muted-foreground md:text-xl">
              CampusOrbit connects students to share resources, rent items, and build a
              sustainable campus community. From electronics to sports gear, find
              everything you need.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              साझा करो, जोड़ो और बढ़ो
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" asChild className="btn-glow">
                <Link href={isAuthenticated ? '/items/new' : '/register'}>
                  Start Listing
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href={isAuthenticated ? '/items' : '/login'}>
                  Explore Items
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="border-t bg-muted/30 py-20">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold">Why Choose CampusOrbit?</h2>
              <p className="mt-4 text-muted-foreground">
                Built specifically for campus communities, CampusOrbit makes sharing easy and safe.
              </p>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <Card key={feature.title} className="border-none bg-card/50 card-hover">
                  <CardHeader>
                    <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <feature.icon className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="container mx-auto px-4 py-20">
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <h2 className="text-3xl font-bold">Ready to Get Started?</h2>
              <p className="mt-4 max-w-md text-primary-foreground/80">
                Join your campus community today and start sharing resources with fellow students.
              </p>
              <Button
                size="lg"
                variant="secondary"
                className="mt-8"
                asChild
              >
                <Link href={isAuthenticated ? '/dashboard' : '/register'}>
                  {isAuthenticated ? 'Go to Dashboard' : 'Create Your Account'}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-primary">
                <span className="text-sm font-bold text-primary-foreground">C</span>
              </div>
              <span className="font-semibold">CampusOrbit</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Built for campus communities. Share responsibly.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
