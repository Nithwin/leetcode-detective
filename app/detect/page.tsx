'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ArrowRight, Loader2, BarChart3, FileText, Zap, Shield } from 'lucide-react';

export default function DetectPage() {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) return;
    setLoading(true);
    router.push(`/report/${encodeURIComponent(trimmed)}`);
  };

  return (
    <main className="relative z-[1] min-h-[calc(100vh-72px)] flex flex-col items-center justify-center px-6 pt-32 pb-24">
      {/* Background */}
      <div className="absolute top-[15%] left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(220,38,38,0.06)_0%,transparent_70%)] pointer-events-none" />

      <div className="text-center max-w-lg w-full relative">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#dc2626] to-[#991b1b] flex items-center justify-center mx-auto mb-7
          shadow-[0_0_40px_rgba(220,38,38,0.15)]">
          <Search size={28} className="text-white" />
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-4">
          Analyze a{' '}
          <span className="text-gradient-crimson">LeetCode Profile</span>
        </h1>

        <p className="text-white/30 text-[14px] sm:text-[15px] leading-relaxed mb-9 max-w-md mx-auto">
          Enter any LeetCode username to generate a comprehensive AI detection report
          with confidence scores and per-dimension analysis.
        </p>

        <form className="flex flex-col gap-3.5" onSubmit={handleSubmit}>
          <div className="flex items-stretch bg-white/[0.025] border border-white/[0.06] rounded-2xl overflow-hidden
            transition-all duration-300 focus-within:border-[#dc2626]/30 focus-within:shadow-[0_0_0_3px_rgba(220,38,38,0.06),0_0_40px_rgba(220,38,38,0.04)]">
            <span className="flex items-center px-4 bg-white/[0.02] border-r border-white/[0.05] text-white/20 text-sm font-mono whitespace-nowrap">
              leetcode.com/u/
            </span>
            <input
              id="detect-input"
              type="text"
              placeholder="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              autoFocus
              autoComplete="off"
              className="flex-1 px-5 py-4.5 bg-transparent border-none text-white text-base font-mono outline-none placeholder:text-white/15 disabled:opacity-50"
            />
          </div>

          <button
            id="detect-btn"
            type="submit"
            disabled={loading || !username.trim()}
            className="group flex items-center justify-center gap-2.5 px-4 py-4.5 rounded-2xl text-[15px] font-bold cursor-pointer
              bg-gradient-to-r from-[#dc2626] to-[#ef4444] text-white
              transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_40px_rgba(220,38,38,0.3)]
              disabled:opacity-30 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Scanning profile...
              </>
            ) : (
              <>
                Generate Report
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        <div className="flex items-center justify-center gap-5 mt-8 flex-wrap">
          {[
            { Icon: BarChart3, label: '6 dimensions' },
            { Icon: FileText, label: 'PDF export' },
            { Icon: Zap, label: 'Instant' },
            { Icon: Shield, label: 'Free' },
          ].map((chip, i) => (
            <div key={i} className="flex items-center gap-1.5 text-[11px] text-white/20 font-medium">
              <chip.Icon size={12} className="text-[#dc2626]/40" />
              {chip.label}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
