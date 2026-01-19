import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Mic, Download, Share2, BookOpen, Sparkles, Headphones } from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-screen bg-background" data-testid="landing-page">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2" data-testid="logo">
            <Headphones className="w-6 h-6 text-primary" strokeWidth={1.5} />
            <span className="font-display text-xl font-semibold">StoryWave</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/pricing">
              <Button variant="ghost" data-testid="pricing-nav-btn">Pricing</Button>
            </Link>
            <Link to="/login">
              <Button variant="ghost" data-testid="login-nav-btn">Log in</Button>
            </Link>
            <Link to="/signup">
              <Button data-testid="signup-nav-btn" className="rounded-full">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-left">
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight mb-6" data-testid="hero-title">
            <span className="text-foreground">Turn your stories into</span><br />
            <span className="text-primary">cinematic audio</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mb-8">
            Transform written chapters into immersive narrated experiences with AI-powered 
            voice generation and contextual sound effects. No audio editing required.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/signup">
              <Button size="lg" className="rounded-full px-8" data-testid="hero-cta-btn">
                Start Creating Free
              </Button>
            </Link>
            <Link to="/pricing">
              <Button size="lg" variant="outline" className="rounded-full px-8" data-testid="hero-pricing-btn">
                View Pricing
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 border-t border-border/40">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold mb-12 text-left text-foreground">
            How it works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-left" data-testid="step-1">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <BookOpen className="w-5 h-5 text-primary" strokeWidth={1.5} />
              </div>
              <h3 className="font-medium text-lg mb-2 text-foreground">1. Paste your chapter</h3>
              <p className="text-muted-foreground text-sm">
                Write or paste your story content. Upload .txt or .docx files directly.
              </p>
            </div>
            <div className="text-left" data-testid="step-2">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Sparkles className="w-5 h-5 text-primary" strokeWidth={1.5} />
              </div>
              <h3 className="font-medium text-lg mb-2 text-foreground">2. Choose your style</h3>
              <p className="text-muted-foreground text-sm">
                Select genre, mood, and narrator voice to match your story's tone.
              </p>
            </div>
            <div className="text-left" data-testid="step-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Mic className="w-5 h-5 text-primary" strokeWidth={1.5} />
              </div>
              <h3 className="font-medium text-lg mb-2 text-foreground">3. Generate audio</h3>
              <p className="text-muted-foreground text-sm">
                AI creates narration with contextual sound effects automatically.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 border-t border-border/40">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold mb-12 text-left text-foreground">
            Built for storytellers
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 border border-border/50 rounded-lg bg-card" data-testid="feature-voices">
              <Mic className="w-5 h-5 text-primary mb-4" strokeWidth={1.5} />
              <h3 className="font-medium mb-2 text-foreground">Professional voices</h3>
              <p className="text-sm text-muted-foreground">
                Choose from expressive male and female AI narrators.
              </p>
            </div>
            <div className="p-6 border border-border/50 rounded-lg bg-card" data-testid="feature-sounds">
              <Sparkles className="w-5 h-5 text-primary mb-4" strokeWidth={1.5} />
              <h3 className="font-medium mb-2 text-foreground">Smart sound effects</h3>
              <p className="text-sm text-muted-foreground">
                Automatic ambience and effects based on your story content.
              </p>
            </div>
            <div className="p-6 border border-border/50 rounded-lg bg-card" data-testid="feature-download">
              <Download className="w-5 h-5 text-primary mb-4" strokeWidth={1.5} />
              <h3 className="font-medium mb-2 text-foreground">Download MP3</h3>
              <p className="text-sm text-muted-foreground">
                Export your audio and use it anywhere you want.
              </p>
            </div>
            <div className="p-6 border border-border/50 rounded-lg bg-card" data-testid="feature-share">
              <Share2 className="w-5 h-5 text-primary mb-4" strokeWidth={1.5} />
              <h3 className="font-medium mb-2 text-foreground">Private sharing</h3>
              <p className="text-sm text-muted-foreground">
                Generate secure links to share previews with beta readers.
              </p>
            </div>
            <div className="p-6 border border-border/50 rounded-lg bg-card" data-testid="feature-genres">
              <BookOpen className="w-5 h-5 text-primary mb-4" strokeWidth={1.5} />
              <h3 className="font-medium mb-2 text-foreground">Genre presets</h3>
              <p className="text-sm text-muted-foreground">
                Fantasy, Romance, Thriller — optimized audio for each genre.
              </p>
            </div>
            <div className="p-6 border border-border/50 rounded-lg bg-card" data-testid="feature-moods">
              <Headphones className="w-5 h-5 text-primary mb-4" strokeWidth={1.5} />
              <h3 className="font-medium mb-2 text-foreground">Mood settings</h3>
              <p className="text-sm text-muted-foreground">
                Calm, Emotional, Tense, Dark — set the perfect atmosphere.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 border-t border-border/40">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold mb-4 text-foreground">
            Ready to bring your stories to life?
          </h2>
          <p className="text-muted-foreground mb-8">
            Start with 2 free chapters per day. Upgrade anytime for unlimited access.
          </p>
          <Link to="/signup">
            <Button size="lg" className="rounded-full px-8" data-testid="cta-signup-btn">
              Create Free Account
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-border/40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Headphones className="w-5 h-5 text-muted-foreground" strokeWidth={1.5} />
            <span className="text-sm text-muted-foreground">StoryWave</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link to="/pricing" className="hover:text-foreground">Pricing</Link>
            <Link to="/login" className="hover:text-foreground">Login</Link>
            <Link to="/signup" className="hover:text-foreground">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
