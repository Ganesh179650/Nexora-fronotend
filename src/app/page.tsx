'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Logo } from '@/components/shared/logo';
import { Button } from '@/components/ui/button';
import {
  BarChart3, FolderKanban, ListChecks, Bot, Bell, ShieldCheck,
  ArrowRight, Check, ChevronDown, Sparkles, TrendingUp, Users,
  Clock, FileText, Zap, Globe,
} from 'lucide-react';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.5 },
};

function Nav() {
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <header className={`sticky top-0 z-50 transition-all ${scrolled ? 'glass-strong' : ''}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex">
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#analytics" className="hover:text-foreground">Analytics</a>
          <a href="#assistant" className="hover:text-foreground">Assistant</a>
          <a href="#how-it-works" className="hover:text-foreground">How it works</a>
          <a href="#faq" className="hover:text-foreground">FAQ</a>
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Button variant="ghost" asChild><Link href="/login">Sign In</Link></Button>
          <Button asChild><Link href="/register">Get Started <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
        </div>
        <button className="rounded-md p-2 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
          <span className="block h-0.5 w-5 bg-foreground" />
          <span className="mt-1 block h-0.5 w-5 bg-foreground" />
          <span className="mt-1 block h-0.5 w-5 bg-foreground" />
        </button>
      </div>
      {open && (
        <div className="border-t bg-background px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium">
            <a href="#features" onClick={() => setOpen(false)}>Features</a>
            <a href="#analytics" onClick={() => setOpen(false)}>Analytics</a>
            <a href="#assistant" onClick={() => setOpen(false)}>Assistant</a>
            <a href="#how-it-works" onClick={() => setOpen(false)}>How it works</a>
            <a href="#faq" onClick={() => setOpen(false)}>FAQ</a>
            <div className="mt-2 flex gap-3">
              <Button variant="outline" className="flex-1" asChild><Link href="/login">Sign In</Link></Button>
              <Button className="flex-1" asChild><Link href="/register">Get Started</Link></Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section className="aurora relative overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/4 h-[420px] w-[420px] rounded-full bg-accent/20 blur-3xl" />
      <div className="pointer-events-none absolute -top-32 right-1/4 h-[380px] w-[380px] rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 left-1/2 h-[300px] w-[500px] -translate-x-1/2 rounded-full bg-info/10 blur-3xl" />
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <motion.div {...fadeUp} className="glass mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            AI-ready analytics & project management
          </motion.div>
          <motion.h1 {...fadeUp} transition={{ duration: 0.5, delay: 0.05 }}
            className="font-heading text-4xl font-extrabold tracking-tight sm:text-6xl">
            Run projects with<br />
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">clarity and speed</span>
          </motion.h1>
          <motion.p {...fadeUp} transition={{ duration: 0.5, delay: 0.1 }}
            className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
            NEXORA unifies project tracking, task management, analytics and an AI-ready
            assistant in one premium workspace for modern teams.
          </motion.p>
          <motion.div {...fadeUp} transition={{ duration: 0.5, delay: 0.15 }}
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button size="lg" asChild>
              <Link href="/register">Get Started <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
            <Button size="lg" variant="ghost" asChild>
              <a href="#features">Explore Features</a>
            </Button>
          </motion.div>
        </div>

        {/* Product preview mock */}
        <motion.div {...fadeUp} transition={{ duration: 0.6, delay: 0.2 }} className="mx-auto mt-16 max-w-5xl">
          <div className="glass-strong overflow-hidden rounded-2xl shadow-popover">
            <div className="flex items-center gap-2 border-b bg-muted/50 px-4 py-3">
              <span className="h-3 w-3 rounded-full bg-red-400" />
              <span className="h-3 w-3 rounded-full bg-amber-400" />
              <span className="h-3 w-3 rounded-full bg-emerald-400" />
              <span className="ml-3 text-xs text-muted-foreground">app.nexora.ai/dashboard</span>
            </div>
            <div className="grid grid-cols-4 gap-4 p-6">
              {[
                { label: 'Active Projects', value: '12', delta: '+2', color: 'text-primary' },
                { label: 'Pending Tasks', value: '38', delta: '-5', color: 'text-amber-500' },
                { label: 'Completion Rate', value: '74%', delta: '+8%', color: 'text-emerald-500' },
                { label: 'Overdue', value: '3', delta: '-1', color: 'text-red-500' },
              ].map((k) => (
                <div key={k.label} className="rounded-xl border bg-background p-4">
                  <p className="text-xs text-muted-foreground">{k.label}</p>
                  <p className={`mt-1 font-heading text-2xl font-bold ${k.color}`}>{k.value}</p>
                  <p className="text-xs text-muted-foreground">{k.delta} this week</p>
                </div>
              ))}
              <div className="col-span-4 mt-2 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border bg-background p-4 sm:col-span-2">
                  <p className="mb-3 text-xs font-medium text-muted-foreground">Task completion trend</p>
                  <div className="flex h-24 items-end gap-2">
                    {[40, 55, 45, 70, 62, 80, 75, 90].map((h, i) => (
                      <div key={i} className="flex-1 rounded-t bg-primary/80" style={{ height: `${h}%` }} />
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border bg-background p-4">
                  <p className="mb-3 text-xs font-medium text-muted-foreground">Status</p>
                  <div className="space-y-2 text-xs">
                    {[['Active', 'bg-primary', '8'], ['On Hold', 'bg-amber-500', '2'], ['Completed', 'bg-emerald-500', '2']].map(([l, c, n]) => (
                      <div key={l} className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-muted-foreground"><span className={`h-2 w-2 rounded-full ${c}`} />{l}</span>
                        <span className="font-semibold">{n}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

const FEATURES = [
  { icon: FolderKanban, title: 'Project Management', desc: 'Plan, track and deliver projects with statuses, priorities, deadlines and progress indicators.' },
  { icon: ListChecks, title: 'Task Management', desc: 'Organize work in list or Kanban views. Assign priorities, due dates and owners in seconds.' },
  { icon: BarChart3, title: 'Real Analytics', desc: 'Every KPI, chart and trend is computed from your actual data — no fake numbers.' },
  { icon: FileText, title: 'Reports & Export', desc: 'Generate project and task reports, filter by date, and export clean CSV files.' },
  { icon: Bell, title: 'Notifications', desc: 'Stay on top of deadline reminders, task updates and project activity in real time.' },
  { icon: ShieldCheck, title: 'Secure by Design', desc: 'JWT sessions, HttpOnly cookies, CSRF protection and strict per-user data isolation.' },
];

function Features() {
  return (
    <section id="features" className="border-t bg-muted/30 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">Features</p>
          <h2 className="mt-3 font-heading text-3xl font-bold sm:text-4xl">Everything your team needs, in one place</h2>
          <p className="mt-4 text-muted-foreground">A complete workspace designed for project managers, founders and freelancers.</p>
        </motion.div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.05 }}>
              <div className="group h-full rounded-2xl glass p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-popover">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AnalyticsShowcase() {
  return (
    <section id="analytics" className="py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
        <motion.div {...fadeUp}>
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">Analytics</p>
          <h2 className="mt-3 font-heading text-3xl font-bold sm:text-4xl">Decisions backed by real data</h2>
          <p className="mt-4 text-muted-foreground">
            Track project health, task throughput and team velocity with interactive charts.
            Filter by date range, compare project performance and spot bottlenecks early.
          </p>
          <ul className="mt-6 space-y-3">
            {['Project status & priority distributions', 'Weekly task completion trends', 'Per-project performance comparison', 'Overdue and upcoming deadline alerts'].map((t) => (
              <li key={t} className="flex items-center gap-3 text-sm">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500"><Check className="h-3 w-3" /></span>
                {t}
              </li>
            ))}
          </ul>
        </motion.div>
        <motion.div {...fadeUp} transition={{ delay: 0.1 }} className="glass rounded-2xl p-6 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold">Project performance</p>
            <span className="text-xs text-muted-foreground">Last 30 days</span>
          </div>
          <div className="space-y-4">
            {[
              { name: 'Mobile Banking Dashboard', v: 82 },
              { name: 'Customer Analytics Platform', v: 64 },
              { name: 'SaaS Subscription Manager', v: 45 },
            ].map((p) => (
              <div key={p.name}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium">{p.name}</span>
                  <span className="text-muted-foreground">{p.v}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent" style={{ width: `${p.v}%` }} />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function AssistantShowcase() {
  return (
    <section id="assistant" className="border-t bg-muted/30 py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
        <motion.div {...fadeUp} className="order-2 lg:order-1">
          <div className="glass rounded-2xl shadow-popover">
            <div className="flex items-center gap-3 border-b px-5 py-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary"><Bot className="h-5 w-5" /></div>
              <div>
                <p className="text-sm font-semibold">Nexora Assistant</p>
                <p className="text-xs text-muted-foreground">Demo Assistant — Rule-Based Mode</p>
              </div>
            </div>
            <div className="space-y-4 p-5">
              <div className="ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground">
                Which projects are overdue?
              </div>
              <div className="max-w-[85%] rounded-2xl rounded-bl-sm border bg-muted/60 px-4 py-2.5 text-sm">
                You have 1 overdue project and 4 overdue tasks. The biggest risk is “SaaS Subscription Manager” — due 8 days ago at 45% complete.
              </div>
              <div className="ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground">
                Suggest next steps
              </div>
              <div className="max-w-[85%] rounded-2xl rounded-bl-sm border bg-muted/60 px-4 py-2.5 text-sm">
                • Clear overdue tasks first — they are the biggest risk.<br />• Focus on urgent project: SaaS Subscription Manager.<br />• Update task statuses to keep analytics accurate.
              </div>
            </div>
          </div>
        </motion.div>
        <motion.div {...fadeUp} className="order-1 lg:order-2">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">AI Assistant</p>
          <h2 className="mt-3 font-heading text-3xl font-bold sm:text-4xl">Ask questions about your work</h2>
          <p className="mt-4 text-muted-foreground">
            A contextual assistant that answers from your real project and task data —
            progress summaries, overdue items, priorities and suggested next steps.
          </p>
          <p className="mt-4 rounded-lg border border-dashed bg-card px-4 py-3 text-xs text-muted-foreground">
            Currently running in <strong>Demo Assistant — Rule-Based Mode</strong>. A generative AI
            provider can be integrated later without changing the UI.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

const STEPS = [
  { icon: Users, title: 'Create your workspace', desc: 'Register in seconds and get a private workspace instantly.' },
  { icon: FolderKanban, title: 'Add projects & tasks', desc: 'Define projects, break them into tasks, set priorities and deadlines.' },
  { icon: TrendingUp, title: 'Track & improve', desc: 'Monitor analytics, generate reports and ask the assistant for insights.' },
];

function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">How it works</p>
          <h2 className="mt-3 font-heading text-3xl font-bold sm:text-4xl">Up and running in minutes</h2>
        </motion.div>
        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <motion.div key={s.title} {...fadeUp} transition={{ delay: i * 0.1 }} className="relative text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-card">
                <s.icon className="h-6 w-6" />
              </div>
              <p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">Step {i + 1}</p>
              <h3 className="font-heading text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const FAQS = [
  { q: 'Is my data private?', a: 'Yes. Every user only sees their own projects, tasks, reports and notifications. The backend enforces resource-level authorization on every request.' },
  { q: 'Does the AI assistant use a real AI model?', a: 'Not yet. The current version ships with a deterministic, rule-based demo assistant that answers from your actual data. A generative AI provider can be integrated later behind the same interface.' },
  { q: 'Can I export my data?', a: 'Yes — project, task and summary reports can be exported as CSV directly from the Reports page.' },
  { q: 'Is there a mobile app?', a: 'NEXORA is a responsive web app that works on phones, tablets and desktops.' },
  { q: 'How is authentication handled?', a: 'JWT sessions stored in secure HttpOnly cookies with CSRF protection — tokens never touch localStorage.' },
];

function Faq() {
  const [openIdx, setOpenIdx] = React.useState<number | null>(0);
  return (
    <section id="faq" className="border-t bg-muted/30 py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="text-center">
          <h2 className="font-heading text-3xl font-bold">Frequently asked questions</h2>
        </motion.div>
        <div className="mt-10 space-y-3">
          {FAQS.map((f, i) => (
            <motion.div key={f.q} {...fadeUp} transition={{ delay: i * 0.04 }} className="glass overflow-hidden rounded-xl">
              <button
                className="flex w-full items-center justify-between px-5 py-4 text-left"
                onClick={() => setOpenIdx(openIdx === i ? null : i)}
                aria-expanded={openIdx === i}
              >
                <span className="font-medium">{f.q}</span>
                <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${openIdx === i ? 'rotate-180' : ''}`} />
              </button>
              {openIdx === i && <p className="border-t px-5 py-4 text-sm text-muted-foreground">{f.a}</p>}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Cta() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="brand-gradient relative overflow-hidden rounded-3xl px-8 py-16 text-center text-white shadow-popover">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-accent/40 blur-2xl" />
          <h2 className="font-heading text-3xl font-bold sm:text-4xl">Start managing smarter today</h2>
          <p className="mx-auto mt-4 max-w-md text-white/80">Create your free workspace and see your projects clearly.</p>
          <div className="mt-8 flex justify-center gap-3">
            <Button size="lg" variant="secondary" asChild><Link href="/register">Get Started</Link></Button>
            <Button size="lg" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t bg-muted/30 py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6">
        <Logo />
        <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} NEXORA AI. All rights reserved.</p>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#faq" className="hover:text-foreground">FAQ</a>
          <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Demo Assistant — Rule-Based Mode</span>
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main>
        <Hero />
        <Features />
        <AnalyticsShowcase />
        <AssistantShowcase />
        <HowItWorks />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
