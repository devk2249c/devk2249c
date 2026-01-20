import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Headphones, Check, Crown, Zap, MessageCircle } from 'lucide-react';

const Pricing = () => {
  const { isAuthenticated, user } = useAuth();

  const plans = [
    {
      name: 'Free',
      price: '$0',
      description: 'Perfect for trying out StoryWave',
      features: [
        '2 chapters per day',
        'All genres & moods',
        'Male & female voices',
        'MP3 download',
        'Private share links'
      ],
      cta: isAuthenticated ? 'Current Plan' : 'Get Started',
      ctaLink: isAuthenticated ? '/dashboard' : '/signup',
      highlighted: false,
      disabled: isAuthenticated && !user?.is_premium
    },
    {
      name: 'Pro',
      price: '$19',
      period: '/month',
      description: 'For serious storytellers',
      features: [
        'Unlimited chapters',
        'Priority processing',
        'HD audio quality',
        'Longer chapters support',
        'Early access to features',
        'Email support'
      ],
      cta: 'Upgrade Now',
      ctaLink: null, // Manual upgrade
      highlighted: true,
      disabled: user?.is_premium
    }
  ];

  return (
    <div className="min-h-screen bg-background" data-testid="pricing-page">
      {/* Navigation */}
      <nav className="border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <Headphones className="w-6 h-6 text-primary" strokeWidth={1.5} />
            <span className="font-display text-xl font-semibold">StoryWave</span>
          </Link>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button variant="ghost" data-testid="dashboard-nav-btn">Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" data-testid="login-nav-btn">Log in</Button>
                </Link>
                <Link to="/signup">
                  <Button data-testid="signup-nav-btn" className="rounded-full">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mb-4 text-foreground" data-testid="pricing-title">
            Simple, transparent pricing
          </h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Start free with 2 chapters per day. Upgrade when you need more.
          </p>
        </div>

        {/* Plans */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {plans.map((plan) => (
            <Card 
              key={plan.name}
              className={`border-border/50 ${plan.highlighted ? 'border-primary/50 bg-card' : ''}`}
              data-testid={`plan-${plan.name.toLowerCase()}`}
            >
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  {plan.highlighted && <Crown className="w-5 h-5 text-primary" />}
                  <CardTitle className="font-display text-xl text-foreground">{plan.name}</CardTitle>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-semibold text-foreground">{plan.price}</span>
                  {plan.period && <span className="text-muted-foreground">{plan.period}</span>}
                </div>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-primary shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                {plan.ctaLink ? (
                  <Link to={plan.ctaLink}>
                    <Button 
                      className={`w-full rounded-full ${plan.highlighted ? '' : 'variant-outline'}`}
                      variant={plan.highlighted ? 'default' : 'outline'}
                      disabled={plan.disabled}
                      data-testid={`cta-${plan.name.toLowerCase()}`}
                    >
                      {plan.cta}
                    </Button>
                  </Link>
                ) : (
                  <Button 
                    className="w-full rounded-full"
                    disabled={plan.disabled}
                    onClick={() => document.getElementById('upgrade-section')?.scrollIntoView({ behavior: 'smooth' })}
                    data-testid={`cta-${plan.name.toLowerCase()}`}
                  >
                    {plan.disabled ? 'Already Pro' : plan.cta}
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Upgrade Instructions */}
        <div id="upgrade-section" className="border-t border-border/40 pt-16">
          <div className="max-w-2xl mx-auto text-center">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Zap className="w-6 h-6 text-primary" />
            </div>
            <h2 className="font-display text-2xl font-semibold mb-4 text-foreground">
              Ready to upgrade?
            </h2>
            <p className="text-muted-foreground mb-8">
              To upgrade to Pro, please complete the payment using one of the methods below. 
              Once confirmed, your account will be upgraded within 24 hours.
            </p>
            
            <div className="grid sm:grid-cols-2 gap-4 text-left">
              <Card className="border-border/50">
                <CardContent className="p-6">
                  <h3 className="font-medium mb-2 text-foreground">Pay via Razorpay</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Click the link below to complete your payment securely.
                  </p>
                  <Button variant="outline" className="w-full rounded-full" asChild>
                    <a 
                      href="https://razorpay.me/@storywave" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      data-testid="razorpay-link"
                    >
                      Pay with Razorpay
                    </a>
                  </Button>
                </CardContent>
              </Card>
              
              <Card className="border-border/50">
                <CardContent className="p-6">
                  <h3 className="font-medium mb-2 flex items-center gap-2 text-foreground">
                    <MessageCircle className="w-4 h-4" />
                    Contact Support
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Message us on WhatsApp for payment assistance.
                  </p>
                  <Button variant="outline" className="w-full rounded-full" asChild>
                    <a 
                      href="https://wa.me/1234567890?text=Hi%2C%20I%20want%20to%20upgrade%20to%20StoryWave%20Pro" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      data-testid="whatsapp-link"
                    >
                      WhatsApp Support
                    </a>
                  </Button>
                </CardContent>
              </Card>
            </div>

            <p className="text-xs text-muted-foreground mt-6">
              After payment, email your receipt to support@storywave.app with your account email.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-border/40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Headphones className="w-5 h-5 text-muted-foreground" strokeWidth={1.5} />
            <span className="text-sm text-muted-foreground">StoryWave</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <Link to="/login" className="hover:text-foreground">Login</Link>
            <Link to="/signup" className="hover:text-foreground">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Pricing;
