import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Briefcase,
  Search,
  Mail,
  BarChart3,
  Sparkles,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-3.5rem)]">
      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Sparkles className="h-4 w-4" />
            <span>AI-Powered Job Tracking</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Track Your Job Search{' '}
            <span className="text-primary">Smarter</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Automatically track applications from your email, discover new opportunities, 
            and get AI-powered insights to land your dream job.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/signin">
              <Button size="lg" className="gap-2">
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline">
                Learn More
              </Button>
            </Link>
          </div>
          
          <p className="text-sm text-muted-foreground">
            Free forever. No credit card required.
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 md:py-24 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Everything You Need</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A complete toolkit to manage your job search efficiently
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard
              icon={<Briefcase className="h-6 w-6" />}
              title="Auto Tracking"
              description="Automatically detect and track job applications from your Gmail inbox"
            />
            <FeatureCard
              icon={<Search className="h-6 w-6" />}
              title="Job Discovery"
              description="Find new opportunities matching your skills and preferences"
            />
            <FeatureCard
              icon={<Mail className="h-6 w-6" />}
              title="AI Emails"
              description="Generate personalized cold emails and follow-ups with AI"
            />
            <FeatureCard
              icon={<BarChart3 className="h-6 w-6" />}
              title="Analytics"
              description="Track your progress with detailed insights and statistics"
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Get started in minutes and never lose track of an application again
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <StepCard
              number={1}
              title="Connect Your Email"
              description="Sign in with Google to automatically sync your job application emails"
            />
            <StepCard
              number={2}
              title="Track Applications"
              description="View all your applications in one place with status updates"
            />
            <StepCard
              number={3}
              title="Get Insights"
              description="Analyze your progress and get AI-powered recommendations"
            />
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-16 md:py-24 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Simple Pricing</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Start free and upgrade when you need more features
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            <PricingCard
              name="Free"
              price="$0"
              description="Perfect for getting started"
              features={[
                'Unlimited applications',
                'Email sync (Gmail)',
                'Basic dashboard',
                'Application timeline',
                'Status tracking',
              ]}
              cta="Get Started"
              highlighted
            />
            <PricingCard
              name="Pro"
              price="$9"
              period="/month"
              description="For serious job seekers"
              features={[
                'Everything in Free',
                'AI email generation',
                'Resume analysis',
                'Job discovery',
                'Priority support',
                'Advanced analytics',
              ]}
              cta="Coming Soon"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" />
              <span className="font-semibold">JobTracker</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 JobTracker. Built for job seekers.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="p-6 rounded-xl bg-card border hover:shadow-lg transition-shadow">
      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  );
}

function StepCard({
  number,
  title,
  description,
}: {
  number: number;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center">
      <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mx-auto mb-4">
        {number}
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  );
}

function PricingCard({
  name,
  price,
  period = '',
  description,
  features,
  cta,
  highlighted = false,
}: {
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  cta: string;
  highlighted?: boolean;
}) {
  return (
    <div
      className={`p-6 rounded-xl border ${
        highlighted
          ? 'border-primary bg-primary/5'
          : 'bg-card'
      }`}
    >
      <div className="mb-4">
        <h3 className="text-lg font-semibold">{name}</h3>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>
      <div className="mb-6">
        <span className="text-4xl font-bold">{price}</span>
        <span className="text-muted-foreground">{period}</span>
      </div>
      <ul className="space-y-3 mb-6">
        {features.map((feature) => (
          <li key={feature} className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="h-4 w-4 text-green-500" />
            {feature}
          </li>
        ))}
      </ul>
      <Button className="w-full" variant={highlighted ? 'default' : 'outline'}>
        {cta}
      </Button>
    </div>
  );
}
