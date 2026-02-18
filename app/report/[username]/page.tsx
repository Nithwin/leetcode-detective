'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AnalysisReport, Severity } from '@/lib/types';
import {
  ArrowLeft, Download, RefreshCw,
  AlertCircle, TrendingUp, TrendingDown, Shield,
  AlertTriangle, CheckCircle2, XCircle, Info,
  FileText
} from 'lucide-react';
import { generatePDFReport } from '@/app/lib/report-generator';

function getSeverityColor(severity: Severity): string {
  switch (severity) {
    case 'critical': return '#ff3b5c';
    case 'suspicious': return '#ffb830';
    case 'normal': return '#22c55e';
  }
}

function getScoreColor(score: number): string {
  if (score >= 70) return '#ff3b5c';
  if (score >= 40) return '#ffb830';
  return '#22c55e';
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function formatContestDate(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

const severityStyles: Record<string, { bg: string; border: string; text: string; icon: typeof AlertCircle }> = {
  critical: { bg: 'bg-[#ff3b5c]/[0.06]', border: 'border-l-[#ff3b5c]', text: 'text-[#ff3b5c]', icon: XCircle },
  suspicious: { bg: 'bg-[#ffb830]/[0.06]', border: 'border-l-[#ffb830]', text: 'text-[#ffb830]', icon: AlertTriangle },
  normal: { bg: 'bg-[#22c55e]/[0.06]', border: 'border-l-[#22c55e]', text: 'text-[#22c55e]', icon: CheckCircle2 },
};

export default function ReportPage() {
  const params = useParams();
  const router = useRouter();
  const username = decodeURIComponent(params.username as string);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username }),
        });
        const data = await res.json();
        if (!res.ok) { setError(data.error || 'Failed to analyze profile'); return; }
        setReport(data);
      } catch {
        setError('Network error. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [username]);

  /* ── Report Generator ── */
  const handleDownloadReport = () => {
    if (!report) return;
    generatePDFReport(report);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ── Loading ──
  if (loading) {
    return (
      <main className="relative z-[1] min-h-[calc(100vh-72px)] flex flex-col items-center justify-center gap-6">
        <div className="relative">
          <div className="w-16 h-16 border-2 border-white/[0.06] border-t-[#dc2626] rounded-full animate-spin" />
          <Shield size={20} className="text-[#dc2626]/50 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="text-white/50 text-base font-medium">Analyzing profile...</div>
        <div className="text-white/20 text-sm font-mono">{username}</div>
      </main>
    );
  }

  // ── Error ──
  if (error) {
    return (
      <main className="relative z-[1] min-h-[calc(100vh-72px)] flex flex-col items-center justify-center gap-5 text-center px-6">
        <div className="w-16 h-16 rounded-2xl bg-[#ff3b5c]/10 border border-[#ff3b5c]/20 flex items-center justify-center">
          <AlertCircle size={28} className="text-[#ff3b5c]" />
        </div>
        <div className="text-xl font-bold text-white">Analysis Failed</div>
        <div className="text-white/35 max-w-sm text-sm">{error}</div>
        <button
          onClick={() => router.push('/detect')}
          className="mt-2 px-6 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-white/50 text-sm font-medium cursor-pointer
            transition-all hover:border-[#dc2626]/20 hover:text-white/70 flex items-center gap-2"
        >
          <RefreshCw size={14} />
          Try Again
        </button>
      </main>
    );
  }

  if (!report) return null;

  const circumference = 2 * Math.PI * 70;
  const offset = circumference - (report.overallScore / 100) * circumference;
  const scoreColor = getScoreColor(report.overallScore);

  return (
    <main className="relative z-[1] pt-32 px-6 pb-20">
      <div className="max-w-[1100px] mx-auto" ref={reportRef}>
        {/* Header */}
        <div className="text-center mb-12">
          <button
            onClick={() => router.push('/detect')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.02] border border-white/[0.05] text-white/35 text-[12px] font-medium
              cursor-pointer transition-all hover:border-[#dc2626]/15 hover:text-white/60 mb-6"
          >
            <ArrowLeft size={13} />
            New Analysis
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
            AI Detection Report — <span className="text-gradient-crimson">{report.username}</span>
          </h1>
          <div className="text-[13px] text-white/20 font-mono">{formatDate(report.generatedAt)}</div>
        </div>

        {/* ── Confidence Score ── */}
        <div className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-7 sm:p-8 mb-4 backdrop-blur-sm">
          <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/20 mb-6">Overall Confidence</div>
          <div className="flex flex-col sm:flex-row items-center gap-8 sm:gap-10">
            <div className="relative w-44 h-44 shrink-0">
              <svg className="gauge-svg w-full h-full" viewBox="0 0 160 160">
                <circle className="gauge-bg" cx="80" cy="80" r="70" fill="none" />
                <circle className="gauge-fill" cx="80" cy="80" r="70" fill="none" stroke={scoreColor} strokeDasharray={circumference} strokeDashoffset={offset} />
              </svg>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                <div className="text-4xl font-extrabold font-mono" style={{ color: scoreColor }}>{report.overallScore}</div>
                <div className="text-[10px] text-white/15 uppercase tracking-wider mt-1">/ 100</div>
              </div>
            </div>
            <div className="flex-1 text-center sm:text-left">
              <div className="text-xl sm:text-2xl font-bold mb-2" style={{ color: scoreColor }}>{report.verdict}</div>
              <p className="text-white/30 text-[13px] leading-relaxed max-w-md">
                Likelihood score that AI tools were used for contest submissions, based on
                profile statistics, contest performance, and solving patterns.
              </p>
            </div>
          </div>
        </div>

        {/* ── Profile Stats ── */}
        <div className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-7 sm:p-8 mb-4 backdrop-blur-sm">
          <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/20 mb-5">Profile Overview</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { val: report.stats.totalSolved, label: 'Total Solved', color: 'text-white' },
              { val: report.stats.easySolved, label: 'Easy', color: 'text-[#22c55e]' },
              { val: report.stats.mediumSolved, label: 'Medium', color: 'text-[#ffb830]' },
              { val: report.stats.hardSolved, label: 'Hard', color: 'text-[#ff3b5c]' },
              { val: `${(report.stats.acceptanceRate || 0).toFixed(1)}%`, label: 'Acceptance', color: 'text-white/70' },
              { val: Math.round(report.contest.contestRating || 0), label: 'Contest Rating', color: 'text-[#dc2626]' },
              { val: report.contest.contestAttend || 0, label: 'Contests', color: 'text-white/70' },
              { val: `#${report.stats.ranking?.toLocaleString()}`, label: 'Global Rank', color: 'text-white/70' },
            ].map((s, i) => (
              <div key={i} className="py-4 px-3 bg-white/[0.015] border border-white/[0.03] rounded-xl text-center">
                <div className={`text-xl sm:text-2xl font-bold font-mono mb-1 ${s.color}`}>{s.val}</div>
                <div className="text-[9px] text-white/20 uppercase tracking-wider font-medium">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Contest History ── */}
        {report.contest.contestParticipation && report.contest.contestParticipation.length > 0 && (
          <div className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-7 sm:p-8 mb-4 backdrop-blur-sm">
            <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/20 mb-5">Contest History</div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr>
                    {['Contest', 'Date', 'Solved', 'Rank', 'Rating', 'Trend'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-[9px] font-semibold uppercase tracking-wider text-white/15 border-b border-white/[0.05]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {report.contest.contestParticipation.map((entry, i) => (
                    <tr key={i} className="hover:bg-white/[0.015] transition-colors">
                      <td className="px-4 py-3 text-white/60 text-[13px] font-medium border-b border-white/[0.02]">{entry.contest.title}</td>
                      <td className="px-4 py-3 text-white/25 text-[11px] font-mono border-b border-white/[0.02]">{formatContestDate(entry.contest.startTime)}</td>
                      <td className="px-4 py-3 text-[11px] font-mono border-b border-white/[0.02]">
                        <span className={entry.problemsSolved === entry.totalProblems ? 'text-[#ff3b5c] font-bold' : 'text-white/40'}>
                          {entry.problemsSolved}
                        </span>
                        <span className="text-white/15"> / {entry.totalProblems}</span>
                      </td>
                      <td className="px-4 py-3 text-white/30 text-[11px] font-mono border-b border-white/[0.02]">#{entry.ranking.toLocaleString()}</td>
                      <td className="px-4 py-3 text-white/40 text-[11px] font-mono border-b border-white/[0.02]">{Math.round(entry.rating)}</td>
                      <td className="px-4 py-3 text-[11px] font-mono border-b border-white/[0.02]">
                        <span className={`flex items-center gap-1 ${entry.trendDirection === 'UP' ? 'text-[#22c55e]' : 'text-[#ff3b5c]'}`}>
                          {entry.trendDirection === 'UP' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                          {entry.trendDirection}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Analysis Dimensions ── */}
        <div className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-7 sm:p-8 mb-4 backdrop-blur-sm">
          <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/20 mb-5">Analysis Breakdown</div>
          <div className="space-y-1">
            {report.dimensions.map((dim, i) => {
              const s = severityStyles[dim.severity];
              const SIcon = s.icon;
              return (
                <div key={i} className="py-4 border-b border-white/[0.03] last:border-b-0">
                  <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                    <span className="text-[14px] font-semibold text-white/70">{dim.name}</span>
                    <div className="flex items-center gap-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider ${s.bg} ${s.text}`}>
                        <SIcon size={10} />
                        {dim.severity}
                      </span>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
                          <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${dim.score}%`, background: getSeverityColor(dim.severity) }} />
                        </div>
                        <span className="text-[13px] font-bold font-mono min-w-[28px] text-right" style={{ color: getSeverityColor(dim.severity) }}>{dim.score}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-white/25 text-[12px] leading-relaxed">{dim.detail}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Key Findings ── */}
        <div className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-7 sm:p-8 mb-4 backdrop-blur-sm">
          <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/20 mb-5">Key Findings</div>
          <div className="space-y-2.5">
            {report.findings.map((finding, i) => {
              const s = severityStyles[finding.severity];
              const SIcon = s.icon;
              return (
                <div key={i} className={`px-5 py-4 rounded-xl border-l-[3px] ${s.bg} ${s.border}`}>
                  <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
                    <SIcon size={14} className={s.text} />
                    <span className="text-[13px] font-semibold text-white/70">{finding.title}</span>
                    <span className={`text-[9px] font-semibold uppercase tracking-wider ${s.text}`}>{finding.severity}</span>
                  </div>
                  <p className="text-white/30 text-[12px] leading-relaxed">{finding.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Disclaimer ── */}
        <div className="px-6 py-5 bg-[#ffb830]/[0.03] border border-[#ffb830]/[0.08] rounded-xl text-center">
          <div className="flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#ffb830]/80 mb-2">
            <Info size={12} />
            Disclaimer
          </div>
          <p className="text-white/25 text-[11px] leading-relaxed max-w-xl mx-auto">
            This analysis is based on publicly available data and heuristic pattern analysis.
            It does not constitute definitive proof. Only LeetCode&apos;s internal systems can
            provide conclusive evidence.
          </p>
        </div>
      </div>

      {/* ── Actions ── */}
      <div className="flex flex-wrap items-center justify-center gap-3 mt-10">
        <button
          onClick={handleDownloadReport}
          className="group flex items-center gap-2 px-7 py-3.5 rounded-full text-[13px] font-semibold cursor-pointer
            bg-gradient-to-r from-[#dc2626] to-[#ef4444] text-white
            transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(220,38,38,0.3)]"
        >
          <FileText size={14} />
          Download Forensic Report (PDF)
        </button>

        <button
          onClick={() => router.push('/detect')}
          className="flex items-center gap-2 px-5 py-3.5 rounded-full text-[13px] font-medium cursor-pointer
            bg-white/[0.02] border border-white/[0.06] text-white/50
            transition-all hover:border-[#dc2626]/15 hover:text-white/70"
        >
          <RefreshCw size={13} />
          Analyze Another
        </button>
      </div>
    </main>
  );
}
