import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Shield, ArrowUpRight, ArrowDown, Activity, Radio, Cpu, MapPin,
  Truck, CheckCircle2, Layers, Terminal, Mail, Lock
} from 'lucide-react';

const CAPABILITY_PILLS = [
  'DYNAMIC FLEET REALLOCATION',
  'REAL-TIME GIS ROUTING',
  'GEMINI AI TRIAGE',
  'SUPABASE RLS SECURITY',
  'MULTI-AGENCY DISPATCH',
];

const MARQUEE_ITEMS = [
  'EMERGENCY DECISION SUPPORT',
  'DYNAMIC FLEET REALLOCATION',
  'AI-POWERED TRIAGE (GEMINI)',
  'REAL-TIME TELEMETRY & GIS',
  'USGS & IMD LIVE INGESTION',
  'ROLE-BASED ACCESS CONTROL',
];

const CAPABILITIES = [
  {
    index: '01',
    title: 'Priority Triage Engine',
    tag: 'SEVERITY & IMPACT',
    description:
      'Deterministic scoring of concurrent emergencies by severity, affected population, and environmental hazard amplification.',
    icon: Activity,
  },
  {
    index: '02',
    title: 'Dynamic Reallocation',
    tag: 'OPTIMIZATION',
    description:
      'Detects coverage gaps during escalating incidents and recommends unit reassignments with human-in-the-loop approval.',
    icon: Truck,
  },
  {
    index: '03',
    title: 'Live Hazard Ingestion',
    tag: 'USGS • IMD • FIRMS',
    description:
      'Automated pipelines ingest earthquakes, weather observations, and disaster alerts directly into operational GIS layers.',
    icon: Radio,
  },
  {
    index: '04',
    title: 'Gemini AI Co-Pilot',
    tag: 'EXPLAINABILITY',
    description:
      'Contextual incident analysis, reallocation rationale, and operator decision support without compromising deterministic safety.',
    icon: Cpu,
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Ingest & Verify',
    detail: 'Live feeds and dispatcher reports enter Supabase with strict schema validation and RLS.',
  },
  {
    step: '02',
    title: 'Score & Prioritize',
    detail: 'The priority engine ranks incidents and surfaces critical resource bottlenecks.',
  },
  {
    step: '03',
    title: 'Assign & Reallocate',
    detail: 'Dispatchers review AI-assisted recommendations and confirm optimal fleet assignments.',
  },
  {
    step: '04',
    title: 'Respond & Resolve',
    detail: 'Field responders receive mobile turn-by-turn dispatch telemetry and close the loop.',
  },
];

export const KineticLandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fafafa] font-body selection:bg-white selection:text-black overflow-x-hidden">
      {/* ─── TOP EDITORIAL NAVIGATION (manishsk.in style) ───────────────────── */}
      <header className="sticky top-0 z-50 bg-[#09090b]/85 backdrop-blur-md border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#141418] border border-white/[0.12] flex items-center justify-center">
              <Shield className="w-4 h-4 text-blue-400" />
            </div>
            <span className="font-display text-lg font-extrabold tracking-tight uppercase text-white">
              RESQAI
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
            <a href="#about" className="hover:text-white transition-colors">About</a>
            <a href="#capabilities" className="hover:text-white transition-colors">Capabilities</a>
            <a href="#workflow" className="hover:text-white transition-colors">How It Works</a>
            <Link to="/control-center" className="hover:text-white transition-colors">Control Center</Link>
            <a href="#contact" className="hover:text-white transition-colors">Contact</a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#141418] border border-white/[0.08] font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>System Operational</span>
            </div>
            <Link
              to="/login"
              className="editorial-btn-secondary px-4 py-1.5 inline-flex items-center gap-1.5"
            >
              <Lock className="w-3 h-3" /> Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* ─── HERO SECTION ───────────────────────────────────────────────────── */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 md:pt-20 md:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-8 animate-fade-in">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500">
              <span>// RESQAI PLATFORM 2026 // EMERGENCY DECISION SUPPORT</span>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141418] border border-white/[0.08] text-zinc-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                REAL-TIME DISPATCH READY
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-5xl sm:text-7xl md:text-[5.25rem] font-extrabold uppercase tracking-[-0.04em] leading-[0.92] text-white">
                RESQ
                <br />
                AI<span className="text-emerald-400">.</span>
              </h1>
              <p className="font-mono text-xs sm:text-sm uppercase tracking-[0.14em] text-zinc-300 pt-2">
                INTELLIGENT EMERGENCY RESPONSE &amp; RESOURCE REALLOCATION
              </p>
            </div>

            <p className="text-base sm:text-lg text-zinc-400 max-w-xl leading-relaxed">
              Bridging deterministic dispatch algorithms with real-time situational intelligence. When concurrent emergencies escalate, ResQAI prioritizes incidents, coordinates fleet units, and guides field responders.
            </p>

            {/* Capability Pills */}
            <div className="flex flex-wrap gap-2">
              {CAPABILITY_PILLS.map((pill) => (
                <span
                  key={pill}
                  className="px-3.5 py-1.5 rounded-full bg-[#141418] border border-white/[0.08] font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-300"
                >
                  {pill}
                </span>
              ))}
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                onClick={() => navigate('/control-center')}
                className="editorial-btn-primary px-7 py-3.5 inline-flex items-center gap-2"
              >
                Enter Control Center
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate('/simulation')}
                className="editorial-btn-secondary px-7 py-3.5 inline-flex items-center gap-2"
              >
                Run Simulation
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Signature manishsk.in Crosshair ID Frame */}
          <div className="lg:col-span-5 animate-fade-in">
            <div className="relative rounded-2xl bg-[#111114] border border-white/[0.08] p-5 sm:p-6 shadow-2xl">
              {/* Subtle Corner Crosshairs */}
              <span className="absolute -top-2 -left-2 font-mono text-xs text-zinc-600 select-none">+</span>
              <span className="absolute -top-2 -right-2 font-mono text-xs text-zinc-600 select-none">+</span>
              <span className="absolute -bottom-2 -left-2 font-mono text-xs text-zinc-600 select-none">+</span>
              <span className="absolute -bottom-2 -right-2 font-mono text-xs text-zinc-600 select-none">+</span>

              {/* Top ID Row */}
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] font-mono text-[11px] uppercase tracking-[0.14em]">
                <span className="text-zinc-400 flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5 text-blue-400" />
                  ID // RESQ-2026
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  ONLINE
                </span>
              </div>

              {/* Inner Architectural Matrix */}
              <div className="my-5 rounded-xl bg-[#141418] border border-white/[0.08] p-5 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                      COMMAND ARCHITECTURE
                    </p>
                    <p className="font-display text-lg font-bold uppercase text-white mt-0.5">
                      Multi-Role Dispatch Grid
                    </p>
                  </div>
                  <MapPin className="w-5 h-5 text-blue-400" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/control-center"
                    className="p-3.5 rounded-xl bg-[#09090b] border border-white/[0.08] hover:border-blue-500/40 transition group"
                  >
                    <p className="font-mono text-[10px] text-zinc-500 uppercase">Dispatcher</p>
                    <p className="font-display text-sm font-bold text-white mt-1 group-hover:text-blue-400 transition">
                      Control Hub →
                    </p>
                  </Link>
                  <Link
                    to="/driver"
                    className="p-3.5 rounded-xl bg-[#09090b] border border-white/[0.08] hover:border-emerald-500/40 transition group"
                  >
                    <p className="font-mono text-[10px] text-zinc-500 uppercase">Responder</p>
                    <p className="font-display text-sm font-bold text-white mt-1 group-hover:text-emerald-400 transition">
                      Mobile HUD →
                    </p>
                  </Link>
                  <Link
                    to="/map"
                    className="p-3.5 rounded-xl bg-[#09090b] border border-white/[0.08] hover:border-white/25 transition group"
                  >
                    <p className="font-mono text-[10px] text-zinc-500 uppercase">Telemetry</p>
                    <p className="font-display text-sm font-bold text-white mt-1">
                      Live GIS Map →
                    </p>
                  </Link>
                  <Link
                    to="/analytics"
                    className="p-3.5 rounded-xl bg-[#09090b] border border-white/[0.08] hover:border-white/25 transition group"
                  >
                    <p className="font-mono text-[10px] text-zinc-500 uppercase">Evaluation</p>
                    <p className="font-display text-sm font-bold text-white mt-1">
                      Analytics →
                    </p>
                  </Link>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/[0.06] font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  <span>ROLE-BASED ACCESS</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-400">
                    RLS ENFORCED
                  </span>
                </div>
              </div>

              {/* Bottom Metadata Row */}
              <div className="flex items-center justify-between pt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                <span>DISPATCH &amp; TELEMETRY</span>
                <span>// HYDERABAD, IN</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── HORIZONTAL MARQUEE STRIP ───────────────────────────────────────── */}
      <div className="border-y border-white/[0.08] bg-[#111114]/60 py-3.5 overflow-hidden">
        <div className="animate-marquee-left whitespace-nowrap">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400 mx-6 inline-flex items-center gap-6"
            >
              <span>{item}</span>
              <span className="text-zinc-700">•</span>
            </span>
          ))}
        </div>
      </div>

      {/* ─── 01 // ABOUT & ENGINEERING PHILOSOPHY ───────────────────────────── */}
      <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 border-b border-white/[0.08]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6 space-y-6">
            <p className="editorial-eyebrow">// 01 INTRODUCTION</p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-[-0.03em] leading-[1.02] text-white">
              Bridging Dispatch Rigour and Real-Time Intelligence.
            </h2>
            <div className="rounded-2xl bg-[#141418] border border-white/[0.08] p-5 space-y-2.5 font-mono text-xs text-zinc-400">
              <div className="flex items-center gap-2.5">
                <Layers className="w-4 h-4 text-blue-400 shrink-0" />
                <span>PostgreSQL + Supabase Realtime + Edge Functions</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Human-in-the-loop Dispatch &amp; Reallocation Approvals</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
                <span>Built for Urban Emergency Operations</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6 text-zinc-300 text-base sm:text-lg leading-relaxed pt-2 lg:pt-8">
            <p>
              Traditional emergency dispatch systems rely on static queues and manual radio coordination. When multiple high-severity incidents occur simultaneously, response units become misaligned and critical seconds are lost.
            </p>
            <p className="text-zinc-400">
              ResQAI combines deterministic scoring, live geospatial routing, and Gemini AI contextual explanations inside a strict role-based security perimeter — ensuring every dispatch decision is fast, auditable, and operator-approved.
            </p>
            <div className="pt-2">
              <Link
                to="/control-center"
                className="editorial-btn-secondary px-6 py-3 inline-flex items-center gap-2"
              >
                Open Operational Hub →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 02 // CAPABILITIES & FEATURES ──────────────────────────────────── */}
      <section id="capabilities" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 border-b border-white/[0.08]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="space-y-3">
            <p className="editorial-eyebrow">// 02 CAPABILITIES</p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-[-0.03em] text-white">
              Engineered Emergency Systems.
            </h2>
          </div>
          <p className="text-sm text-zinc-400 max-w-md">
            Core operational modules built for dispatchers, administrators, and mobile field responders.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.index}
                className="editorial-card editorial-card-interactive p-7 flex flex-col justify-between gap-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="font-mono text-xs text-zinc-500">{cap.index}</span>
                  <span className="px-3 py-1 rounded-full bg-[#09090b] border border-white/[0.08] font-mono text-[10px] uppercase tracking-wider text-blue-400">
                    {cap.tag}
                  </span>
                </div>
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 text-blue-400 shrink-0" />
                    <h3 className="font-display text-xl font-extrabold uppercase tracking-tight text-white">
                      {cap.title}
                    </h3>
                  </div>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    {cap.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── 03 // HOW IT WORKS ─────────────────────────────────────────────── */}
      <section id="workflow" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 border-b border-white/[0.08]">
        <div className="space-y-3 mb-14">
          <p className="editorial-eyebrow">// 03 ARCHITECTURE &amp; WORKFLOW</p>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-[-0.03em] text-white">
            From Signal to Dispatch.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl bg-[#111114] border border-white/[0.08] p-6 space-y-4 hover:border-white/[0.16] transition"
            >
              <span className="font-mono text-xs font-semibold text-blue-400 tracking-widest">
                STEP {item.step}
              </span>
              <h3 className="font-display text-lg font-extrabold uppercase text-white">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── 04 // CONTACT & LAUNCH CTA ─────────────────────────────────────── */}
      <section id="contact" className="bg-[#111114]/60 border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="max-w-3xl space-y-6">
            <p className="editorial-eyebrow">// 04 COMMAND ACCESS</p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-[-0.03em] text-white leading-[1.02]">
              Ready to Coordinate Live Emergency Operations.
            </h2>
            <p className="text-zinc-400 text-base sm:text-lg">
              Sign in with your assigned operator credentials to enter the Control Center, manage fleet capacity, or launch the mobile Field Responder HUD.
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to="/login"
                className="editorial-btn-primary px-7 py-3.5 inline-flex items-center gap-2"
              >
                Authenticate &amp; Enter
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <a
                href="mailto:manishshivakumar178@gmail.com"
                className="editorial-btn-secondary px-7 py-3.5 inline-flex items-center gap-2"
              >
                <Mail className="w-4 h-4" /> Contact Operations Lead
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─────────────────────────────────────────────────────────── */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
        <div className="flex items-center gap-2">
          <span className="text-zinc-200 font-semibold">RESQAI</span>
          <span>•</span>
          <span>EMERGENCY RESPONSE PLATFORM</span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/control-center" className="hover:text-white transition">Control Center</Link>
          <Link to="/driver" className="hover:text-white transition">Responder</Link>
          <Link to="/simulation" className="hover:text-white transition">Simulation</Link>
          <Link to="/login" className="hover:text-white transition">Login</Link>
        </div>
      </footer>
    </div>
  );
};

export default KineticLandingPage;
