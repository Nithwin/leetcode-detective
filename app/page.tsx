'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Search, ScanEye, BarChart3, Brain, AlertTriangle,
  FileText, ArrowRight, ChevronDown, Shield, Zap,
  Target, TrendingUp, Layers, Activity, Lock,
  Eye, Gauge, GitCompare, Clock, Award,
  ChevronRight, Sparkles, Database, Cpu,
  Plus, Minus
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const PARTICLES = Array.from({ length: 30 }, (_, i) => ({
  left: `${((i * 37 + 13) % 100)}%`,
  top: `${((i * 53 + 7) % 100)}%`,
  width: `${(i % 3) + 1}px`,
  height: `${(i % 3) + 1}px`,
  opacity: 0.03 + (i % 4) * 0.04,
}));

const FEATURES = [
  {
    Icon: ScanEye,
    title: 'Profile Scanner',
    desc: 'Deep-dive into solve history, difficulty distribution, and growth patterns.',
  },
  {
    Icon: BarChart3,
    title: 'Contest Forensics',
    desc: 'Analyze rating climbs, Q4 solve rates, and performance anomalies.',
  },
  {
    Icon: Brain,
    title: '6-Dimension Engine',
    desc: 'Weighted scoring across Rating Gap, Climb Speed, Hard Deficit, and more.',
  },
  {
    Icon: AlertTriangle,
    title: 'Red Flag Detection',
    desc: 'Flag impossible combos — Knight rating in 5 contests with 18 Hard solves.',
  },
  {
    Icon: FileText,
    title: 'PDF Reports',
    desc: 'One-click export with gauge, dimensions, findings — share with your team.',
  },
  {
    Icon: Lock,
    title: 'Privacy First',
    desc: 'We only read public LeetCode data. No accounts, no tracking, no storage.',
  },
];

const STEPS = [
  { num: '01', title: 'Enter Username', desc: 'Type any public LeetCode username into our detector.', Icon: Search },
  { num: '02', title: 'Profile Scan', desc: 'We fetch problems solved, ratings, contest history, and submissions.', Icon: Database },
  { num: '03', title: 'AI Analysis', desc: '6-dimension scoring engine runs pattern detection and anomaly analysis.', Icon: Cpu },
  { num: '04', title: 'Flag Detection', desc: 'Heuristics identify red flags — impossible skill gaps and suspicious patterns.', Icon: AlertTriangle },
  { num: '05', title: 'Report Generated', desc: 'Complete report with confidence gauge, findings, and one-click PDF export.', Icon: FileText },
];

const FAQS = [
  { q: 'How accurate is the detection?', a: 'Our engine uses statistical heuristics and pattern analysis. It provides a confidence score (0-100) based on 6 independent dimensions. While not 100% definitive, scores above 70 strongly correlate with AI-assisted submissions.' },
  { q: 'What data do you analyze?', a: 'We analyze publicly available LeetCode data: problems solved (by difficulty), acceptance rates, contest history (ratings, ranks, problems solved per contest), and submission patterns.' },
  { q: 'Can this be used as proof?', a: 'No. This tool provides statistical analysis for preliminary screening. Only LeetCode\'s internal systems have access to the full data needed for definitive proof. Use our reports as a starting point.' },
  { q: 'Is this free?', a: 'Yes, completely free. No signup, no tracking, no limits. We believe in transparent competitive programming.' },
  { q: 'What are the 6 dimensions?', a: 'Rating vs Problems Solved, Rating Climb Speed, Hard Problem Deficit, Acceptance Rate Anomaly, Skill Variance, and Contest Consistency. Each contributes a weighted score.' },
];

export default function LandingPage() {
  const router = useRouter();
  const storyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const featureRefs = useRef<(HTMLDivElement | null)[]>([]);
  const faqRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero entrance
      const tl = gsap.timeline();
      tl.from('[data-hero-badge]', { opacity: 0, y: -20, duration: 0.7, ease: 'power3.out' })
        .from('[data-hero-title] > *', { opacity: 0, y: 60, stagger: 0.1, duration: 1, ease: 'power3.out' }, '-=0.3')
        .from('[data-hero-sub]', { opacity: 0, y: 20, duration: 0.7, ease: 'power3.out' }, '-=0.5')
        .from('[data-hero-cta]', { opacity: 0, y: 20, duration: 0.6, ease: 'power3.out' }, '-=0.4')
        .from('[data-hero-chips]', { opacity: 0, y: 15, duration: 0.5, ease: 'power3.out' }, '-=0.3');

      // Particles
      gsap.to('.particle', {
        y: 'random(-50, 50)',
        x: 'random(-30, 30)',
        duration: 'random(5, 8)',
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        stagger: { amount: 4, from: 'random' },
      });

      // Features
      featureRefs.current.forEach((el) => {
        if (!el) return;
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
          y: 40, opacity: 0, duration: 0.7, ease: 'power3.out',
        });
      });

      // Steps
      storyRefs.current.forEach((el, i) => {
        if (!el) return;
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: 'top 82%', toggleActions: 'play none none reverse' },
          x: i % 2 === 0 ? -60 : 60, opacity: 0, duration: 0.8, ease: 'power3.out',
        });
      });

      // Counters
      gsap.utils.toArray<HTMLElement>('[data-counter]').forEach((el) => {
        const target = parseInt(el.dataset.counter || '0');
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' },
          duration: 2,
          ease: 'power2.out',
          onUpdate: () => { el.textContent = Math.round(obj.val).toLocaleString() + (el.dataset.suffix || ''); },
        });
      });

      // FAQ
      faqRefs.current.forEach((el) => {
        if (!el) return;
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' },
          y: 30, opacity: 0, duration: 0.6, ease: 'power3.out',
        });
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <main className="relative z-[1]">
      {/* Particles */}
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        {PARTICLES.map((p, i) => (
          <div key={i} className="particle absolute rounded-full bg-[#dc2626]" style={p} />
        ))}
      </div>

      {/* ═══════════ HERO ═══════════ */}
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 pt-28 pb-20 overflow-hidden">
        {/* 3D Background orbs */}
        <div className="absolute top-[-15%] left-[15%] w-[600px] h-[600px] bg-[radial-gradient(circle,rgba(220,38,38,0.08)_0%,transparent_70%)] pointer-events-none animate-float" />
        <div className="absolute bottom-[-5%] right-[5%] w-[400px] h-[400px] bg-[radial-gradient(circle,rgba(249,115,22,0.05)_0%,transparent_70%)] pointer-events-none" style={{ animationDelay: '2s', animationDuration: '8s' }} />
        <div className="absolute top-[30%] right-[20%] w-[200px] h-[200px] bg-[radial-gradient(circle,rgba(239,68,68,0.06)_0%,transparent_70%)] pointer-events-none" style={{ animationDelay: '4s' }} />

        <div
          data-hero-badge
          className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full text-[11px] font-semibold tracking-[0.14em] uppercase
            text-[#ef4444] bg-[#ef4444]/[0.06] border border-[#ef4444]/[0.12]
            backdrop-blur-sm mb-10"
        >
          <div className="w-1.5 h-1.5 rounded-full bg-[#ef4444] animate-pulse-glow" />
          AI Detection Engine v1.0
        </div>

        <h1 data-hero-title className="flex flex-col gap-1 mb-8">
          <span className="text-[2.5rem] sm:text-[3.5rem] lg:text-[4.5rem] font-black tracking-[-0.04em] leading-[1.08] text-white/95">
            Expose
          </span>
          <span className="text-[2.5rem] sm:text-[3.5rem] lg:text-[4.5rem] font-black tracking-[-0.04em] leading-[1.08] text-gradient-crimson">
            AI Cheaters
          </span>
          <span className="text-[2.5rem] sm:text-[3.5rem] lg:text-[4.5rem] font-black tracking-[-0.04em] leading-[1.08] text-white/50">
            on LeetCode
          </span>
        </h1>

        <p data-hero-sub className="text-white/35 text-[15px] sm:text-lg max-w-[520px] leading-[1.8] mb-10">
          Forensic analysis engine that exposes AI-assisted contest solving
          through statistical heuristics and pattern detection.
        </p>

        <div data-hero-cta className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => router.push('/detect')}
            className="group px-8 py-4 rounded-2xl text-[15px] font-bold cursor-pointer flex items-center gap-2.5
              bg-gradient-to-r from-[#dc2626] to-[#ef4444] text-white
              transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(220,38,38,0.35)]"
          >
            <Search size={16} strokeWidth={2.5} />
            Start Detection
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </button>
          <button
            onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
            className="px-7 py-4 rounded-2xl text-[15px] font-medium cursor-pointer flex items-center gap-2
              bg-white/[0.03] border border-white/[0.08] text-white/50
              transition-all duration-300 hover:border-[#dc2626]/20 hover:bg-[#dc2626]/[0.04] hover:text-white/70"
          >
            How It Works
            <ChevronDown size={16} />
          </button>
        </div>

        <div data-hero-chips className="flex flex-wrap items-center justify-center gap-3 mt-14">
          {[
            { Icon: Layers, label: '6 Dimensions' },
            { Icon: Zap, label: 'Instant Results' },
            { Icon: FileText, label: 'PDF Export' },
            { Icon: Lock, label: 'No Signup' },
          ].map((chip, i) => (
            <div key={i} className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.02] border border-white/[0.05] text-white/25 text-[11px] font-medium">
              <chip.Icon size={12} />
              {chip.label}
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════ STATS BAR ═══════════ */}
      <section className="relative z-[1] border-y border-white/[0.05] bg-[#0a0808]/70 backdrop-blur-2xl">
        <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-6 py-10 px-6">
          {[
            { val: 6, label: 'Dimensions', suffix: '', Icon: Target },
            { val: 3, label: 'Data Sources', suffix: '', Icon: Database },
            { val: 100, label: 'Confidence Scale', suffix: '%', Icon: Gauge },
            { val: 5, label: 'Flag Types', suffix: '', Icon: AlertTriangle },
          ].map((stat, i) => (
            <div key={i} className="flex flex-col items-center gap-2 py-2">
              <stat.Icon size={15} className="text-[#dc2626]/40" />
              <div data-counter={stat.val} data-suffix={stat.suffix} className="text-2xl sm:text-3xl font-extrabold font-mono text-white/80">
                0
              </div>
              <div className="text-[10px] text-white/25 uppercase tracking-[0.1em] font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════ FEATURES ═══════════ */}
      <section id="features" className="relative z-[1] py-28 px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase text-white/25 bg-white/[0.02] border border-white/[0.05] mb-5">
            <Sparkles size={11} />
            Capabilities
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-4">
            Everything You Need to <span className="text-gradient-crimson">Investigate</span>
          </h2>
          <p className="text-white/30 text-base max-w-md mx-auto">Powered by statistical analysis and heuristic pattern detection</p>
        </div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((feat, i) => (
            <div
              key={i}
              ref={(el) => { featureRefs.current[i] = el; }}
              className="group relative p-6 rounded-2xl bg-white/[0.02] border border-white/[0.05]
                backdrop-blur-sm transition-all duration-500
                hover:bg-[#dc2626]/[0.03] hover:border-[#dc2626]/[0.12]
                hover:shadow-[0_8px_40px_rgba(220,38,38,0.06)]"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#dc2626] to-[#ef4444] flex items-center justify-center mb-4
                transition-shadow duration-500 group-hover:shadow-[0_0_20px_rgba(220,38,38,0.2)]">
                <feat.Icon size={18} className="text-white" />
              </div>
              <h3 className="text-base font-bold text-white/85 mb-2 tracking-tight">{feat.title}</h3>
              <p className="text-white/30 text-[13px] leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════ HOW IT WORKS ═══════════ */}
      <section id="how-it-works" className="relative z-[1] py-28 px-6 bg-[#0a0808]/40">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase text-white/25 bg-white/[0.02] border border-white/[0.05] mb-5">
            <GitCompare size={11} />
            Process
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-4">
            Five Steps to <span className="text-gradient-crimson">The Truth</span>
          </h2>
          <p className="text-white/30 text-base max-w-md mx-auto">From username to complete forensic report</p>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          {STEPS.map((step, i) => (
            <div
              key={i}
              ref={(el) => { storyRefs.current[i] = el; }}
              className="group flex items-start gap-5 p-5 sm:p-6 rounded-2xl
                bg-white/[0.015] border border-white/[0.04]
                transition-all duration-500 hover:bg-[#dc2626]/[0.03] hover:border-[#dc2626]/[0.1]"
            >
              <div className="shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-[#dc2626] to-[#991b1b] flex items-center justify-center
                text-white text-[11px] font-extrabold font-mono
                transition-shadow duration-500 group-hover:shadow-[0_0_24px_rgba(220,38,38,0.2)]">
                {step.num}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <step.Icon size={15} className="text-[#ef4444]/60" />
                  <h3 className="text-base font-bold text-white/85 tracking-tight">{step.title}</h3>
                </div>
                <p className="text-white/30 text-[13px] leading-relaxed">{step.desc}</p>
              </div>
              <ChevronRight size={16} className="text-white/10 shrink-0 mt-3 transition-colors group-hover:text-[#dc2626]/40" />
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════ SOCIAL PROOF ═══════════ */}
      <section className="relative z-[1] py-20 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: Eye, value: '100%', label: 'Public Data Only', desc: 'No private access needed' },
            { icon: Clock, value: '<5s', label: 'Analysis Time', desc: 'Instant forensic results' },
            { icon: Award, value: '6', label: 'Scoring Dimensions', desc: 'Comprehensive analysis' },
          ].map((item, i) => (
            <div key={i} className="relative p-6 rounded-2xl bg-white/[0.015] border border-white/[0.04] text-center overflow-hidden
              transition-all duration-500 hover:border-[#dc2626]/10">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-12 bg-[radial-gradient(ellipse,rgba(220,38,38,0.08)_0%,transparent_70%)] pointer-events-none" />
              <item.icon size={20} className="text-[#dc2626]/50 mx-auto mb-3" />
              <div className="text-2xl font-extrabold font-mono text-white/80 mb-1">{item.value}</div>
              <div className="text-sm font-semibold text-white/60 mb-1">{item.label}</div>
              <div className="text-[11px] text-white/20">{item.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════ FAQ ═══════════ */}
      <section id="faq" className="relative z-[1] py-28 px-6 bg-[#0a0808]/40">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase text-white/25 bg-white/[0.02] border border-white/[0.05] mb-5">
            <Sparkles size={11} />
            FAQ
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-4">
            Frequently Asked <span className="text-gradient-crimson">Questions</span>
          </h2>
        </div>

        <div className="max-w-2xl mx-auto space-y-3">
          {FAQS.map((faq, i) => (
            <FaqItem key={i} question={faq.q} answer={faq.a} faqRef={(el) => { faqRefs.current[i] = el; }} />
          ))}
        </div>
      </section>

      {/* ═══════════ CTA ═══════════ */}
      <section className="relative z-[1] py-28 px-6 text-center overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[radial-gradient(ellipse,rgba(220,38,38,0.06)_0%,transparent_70%)] pointer-events-none" />
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase text-white/25 bg-white/[0.02] border border-white/[0.05] mb-8">
          <Zap size={11} />
          Get Started
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-5">
          Ready to <span className="text-gradient-crimson">Investigate</span>?
        </h2>
        <p className="text-white/30 text-base sm:text-lg max-w-md mx-auto mb-10 leading-relaxed">
          Enter any LeetCode username and uncover the truth in seconds.
        </p>
        <button
          onClick={() => router.push('/detect')}
          className="group px-10 py-5 rounded-2xl text-base font-bold cursor-pointer inline-flex items-center gap-3
            bg-gradient-to-r from-[#dc2626] to-[#ef4444] text-white
            transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_60px_rgba(220,38,38,0.3)]"
        >
          <Search size={18} strokeWidth={2.5} />
          Launch Detective
          <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
        </button>
        <div className="mt-6 text-[13px] text-white/20 font-medium">Free · No signup · Instant results</div>
      </section>

      {/* ═══════════ FOOTER ═══════════ */}
      <footer className="relative z-[1] border-t border-white/[0.05] py-8 px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white/40">
            <Shield size={14} className="text-[#dc2626]/60" />
            LeetDetective
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4 text-[11px] text-white/20">
            <span>
              © {new Date().getFullYear()} <a href="https://nithwi.xyz" target="_blank" rel="noopener noreferrer" className="hover:text-[#dc2626] transition-colors">Nithwin</a>. All rights reserved.
            </span>
            <span className="hidden sm:inline">·</span>
            <span>AI detection based on statistical heuristics. Not affiliated with LeetCode.</span>
          </div>
        </div>
      </footer>
    </main>
  );
}

/* ── FAQ Accordion Item ── */
function FaqItem({ question, answer, faqRef }: { question: string; answer: string; faqRef: (el: HTMLDivElement | null) => void }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (open && contentRef.current) {
      setHeight(contentRef.current.scrollHeight);
    } else {
      setHeight(0);
    }
  }, [open]);

  return (
    <div
      ref={faqRef}
      className={`rounded-2xl border transition-all duration-300 overflow-hidden
        ${open
          ? 'bg-[#dc2626]/[0.03] border-[#dc2626]/[0.12]'
          : 'bg-white/[0.015] border-white/[0.04] hover:border-white/[0.08]'
        }`}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer bg-transparent border-none"
      >
        <span className="text-[14px] font-semibold text-white/75">{question}</span>
        <span className={`shrink-0 transition-transform duration-300 ${open ? 'rotate-0' : ''}`}>
          {open
            ? <Minus size={16} className="text-[#ef4444]" />
            : <Plus size={16} className="text-white/20" />
          }
        </span>
      </button>
      <div
        ref={contentRef}
        className="overflow-hidden transition-all duration-300"
        style={{ maxHeight: height }}
      >
        <div className="px-6 pb-5 text-[13px] text-white/35 leading-relaxed">
          {answer}
        </div>
      </div>
    </div>
  );
}

