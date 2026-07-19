import React from 'react';
import { motion } from 'framer-motion';
import { PublicLayout } from '@/components/layout/public-layout';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { 
  ArrowRight, 
  BrainCircuit, 
  BarChart3, 
  Target, 
  Users, 
  Map, 
  Zap, 
  CheckCircle2, 
  ChevronRight,
  MessageSquare,
  Search,
  Settings
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from '@/lib/utils';

const features = [
  {
    title: "AI Insight Extraction",
    description: "Upload interviews and surveys. Our AI automatically pulls out feature requests, pain points, and user needs.",
    icon: BrainCircuit,
    color: "text-violet-500",
    bg: "bg-violet-500/10"
  },
  {
    title: "Interview Analysis",
    description: "Process hours of user interviews in minutes. Get accurate transcripts and thematic grouping.",
    icon: MessageSquare,
    color: "text-indigo-500",
    bg: "bg-indigo-500/10"
  },
  {
    title: "Survey Intelligence",
    description: "Quantify qualitative data. Automatically categorize responses and measure sentiment across segments.",
    icon: BarChart3,
    color: "text-blue-500",
    bg: "bg-blue-500/10"
  },
  {
    title: "Roadmap Prioritization",
    description: "Stop guessing what to build next. Prioritize based on actual user evidence and business impact.",
    icon: Map,
    color: "text-purple-500",
    bg: "bg-purple-500/10"
  },
  {
    title: "Customer Segmentation",
    description: "See how different user personas experience your product. Break down insights by segment.",
    icon: Users,
    color: "text-fuchsia-500",
    bg: "bg-fuchsia-500/10"
  },
  {
    title: "Product Opportunity Reports",
    description: "Generate executive-ready reports with one click. Share findings with stakeholders easily.",
    icon: Target,
    color: "text-pink-500",
    bg: "bg-pink-500/10"
  }
];

const tiers = [
  {
    name: "Starter",
    price: "$0",
    description: "Perfect for solo PMs testing the waters.",
    features: ["5 research uploads/mo", "Basic AI extraction", "Manual roadmapping", "1 user seat"],
    cta: "Start for free",
    href: "/sign-up",
    popular: false
  },
  {
    name: "Pro",
    price: "$49",
    period: "/mo",
    description: "For product teams building with confidence.",
    features: ["Unlimited uploads", "Advanced AI themes & segments", "Automated roadmap scoring", "5 user seats", "Executive reporting"],
    cta: "Start 14-day trial",
    href: "/sign-up",
    popular: true
  },
  {
    name: "Enterprise",
    price: "Custom",
    description: "For organizations scaling product discovery.",
    features: ["Everything in Pro", "Custom AI models", "SSO & SAML", "Unlimited seats", "Dedicated success manager"],
    cta: "Contact Sales",
    href: "/sign-up",
    popular: false
  }
];

const faqs = [
  { q: "How accurate is the AI extraction?", a: "DiscoveryOS uses state-of-the-art LLMs fine-tuned specifically for product management workflows. It successfully identifies over 95% of meaningful product insights from raw text." },
  { q: "What types of files can I upload?", a: "You can upload PDFs, CSVs, TXT files, and audio/video transcripts. We support outputs from Zoom, Gong, Dovetail, and Typeform." },
  { q: "Is my data secure and private?", a: "Absolutely. We employ enterprise-grade encryption at rest and in transit. Your data is never used to train public models without explicit consent." },
  { q: "Can I export the roadmap?", a: "Yes, you can export your roadmap to Linear, Jira, or as a CSV. You can also generate PDF executive summaries." }
];

export default function LandingPage() {
  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 lg:pt-36 lg:pb-40 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background -z-10" />
        
        <div className="container px-4 mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8 border border-primary/20"
          >
            <Zap className="w-4 h-4" />
            <span>DiscoveryOS 2.0 is now live</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 max-w-4xl mx-auto"
          >
            Turn Customer Conversations into <span className="text-gradient">Product Decisions.</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            The command center for product discovery. Upload interviews, surveys, and tickets. Let AI extract the signal from the noise and build evidence-based roadmaps.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button size="lg" className="h-14 px-8 text-base rounded-full gap-2 w-full sm:w-auto" asChild>
              <Link href="/sign-up">
                Get Started Free <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-8 text-base rounded-full w-full sm:w-auto glass">
              Book a Demo
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Dashboard Preview Section */}
      <section className="py-12 -mt-16 relative z-10">
        <div className="container px-4 mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="rounded-xl overflow-hidden border border-white/10 shadow-2xl glass p-2 max-w-5xl mx-auto relative group"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 opacity-60" />
            <div className="rounded-lg overflow-hidden bg-card border border-border">
              <div className="h-12 bg-muted/50 border-b flex items-center px-4 gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <div className="w-3 h-3 rounded-full bg-green-500/80" />
                </div>
                <div className="mx-auto bg-background border rounded-md h-7 w-64 flex items-center px-3 text-xs text-muted-foreground shadow-sm">
                  <Search className="w-3 h-3 mr-2" />
                  app.discoveryos.com
                </div>
              </div>
              <div className="flex">
                <div className="w-48 border-r bg-sidebar p-4 hidden md:block opacity-70">
                  <div className="space-y-4">
                    <div className="h-4 w-24 bg-muted rounded" />
                    <div className="space-y-2 mt-8">
                      {[1,2,3,4,5].map(i => <div key={i} className="h-8 bg-muted rounded-md w-full" />)}
                    </div>
                  </div>
                </div>
                <div className="flex-1 p-6 space-y-6">
                  <div className="flex justify-between items-center">
                    <div className="space-y-1">
                      <div className="h-6 w-48 bg-muted rounded" />
                      <div className="h-4 w-32 bg-muted/50 rounded" />
                    </div>
                    <div className="h-10 w-24 bg-primary/20 rounded-md" />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    {[1,2,3].map(i => (
                      <div key={i} className="h-24 bg-card border rounded-xl p-4 flex flex-col justify-between">
                        <div className="h-4 w-16 bg-muted rounded" />
                        <div className="h-8 w-12 bg-muted rounded" />
                      </div>
                    ))}
                  </div>
                  <div className="h-64 bg-card border rounded-xl p-4 flex flex-col gap-4">
                     <div className="h-4 w-32 bg-muted rounded" />
                     <div className="flex-1 bg-muted/30 rounded-lg flex items-end p-4 gap-2">
                       {[40, 70, 45, 90, 65, 80, 55, 75].map((h, i) => (
                         <div key={i} className="flex-1 bg-primary/40 rounded-t-sm" style={{ height: `${h}%` }} />
                       ))}
                     </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-muted/20">
        <div className="container px-4 mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to build the right thing</h2>
            <p className="text-lg text-muted-foreground">DiscoveryOS connects the dots between raw qualitative data and strategic product roadmaps.</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="p-6 rounded-2xl glass-card hover:-translate-y-1 transition-transform duration-300"
              >
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-6", feature.bg, feature.color)}>
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof / Numbers */}
      <section className="py-24 border-y border-border/50">
        <div className="container px-4 mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-border/50 text-center">
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">1M+</div>
              <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Insights Extracted</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">10k+</div>
              <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Product Managers</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">5M+</div>
              <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Hours Saved</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">99%</div>
              <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">AI Accuracy</div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24">
        <div className="container px-4 mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple, transparent pricing</h2>
            <p className="text-lg text-muted-foreground">Start for free, upgrade when your team needs more power.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto items-center">
            {tiers.map((tier, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className={cn(
                  "p-8 rounded-3xl border relative flex flex-col h-full",
                  tier.popular ? "bg-primary/5 border-primary shadow-xl shadow-primary/10 scale-105 z-10" : "glass-card"
                )}
              >
                {tier.popular && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                    Most Popular
                  </div>
                )}
                <div className="mb-8">
                  <h3 className="text-xl font-bold mb-2">{tier.name}</h3>
                  <p className="text-muted-foreground text-sm h-10">{tier.description}</p>
                </div>
                <div className="mb-8 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold">{tier.price}</span>
                  {tier.period && <span className="text-muted-foreground">{tier.period}</span>}
                </div>
                <ul className="space-y-4 mb-8 flex-1">
                  {tier.features.map((f, j) => (
                    <li key={j} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                      <span className="text-sm">{f}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  asChild 
                  className={cn("w-full rounded-full", tier.popular ? "" : "bg-muted text-foreground hover:bg-muted/80")}
                  variant={tier.popular ? "default" : "secondary"}
                >
                  <Link href={tier.href}>{tier.cta}</Link>
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24 bg-muted/20">
        <div className="container px-4 mx-auto max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Frequently Asked Questions</h2>
          </div>
          
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, i) => (
              <AccordionItem key={i} value={`item-${i}`} className="border-b-border/50">
                <AccordionTrigger className="text-left text-base font-semibold hover:text-primary transition-colors">{faq.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed text-base">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/20 blur-[120px] rounded-full -z-10" />
        <div className="container px-4 mx-auto text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Ready to build better products?</h2>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Join thousands of product managers who use DiscoveryOS to turn user feedback into successful features.
          </p>
          <Button size="lg" className="h-14 px-10 text-lg rounded-full" asChild>
            <Link href="/sign-up">Start your free trial</Link>
          </Button>
        </div>
      </section>
    </PublicLayout>
  );
}
