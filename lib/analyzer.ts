import {
  LeetCodeProfile,
  LeetCodeStats,
  ContestData,
  AnalysisReport,
  DimensionScore,
  Finding,
  Severity,
} from './types';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function getSeverity(score: number): Severity {
  if (score >= 70) return 'critical';
  if (score >= 40) return 'suspicious';
  return 'normal';
}

// ── Dimension 1: Rating vs Problems Solved ──────────────────────────
function analyzeRatingVsProblems(stats: LeetCodeStats, contest: ContestData): DimensionScore {
  const rating = contest.contestRating || 0;
  const solved = stats.totalSolved || 1;

  // Expected problems solved for a given rating (rough heuristic)
  // 1500 rating → ~200 problems, 1800 → ~500, 2000 → ~800, 2200+ → ~1000+
  let expectedSolved = 50;
  if (rating >= 1400) expectedSolved = 150;
  if (rating >= 1600) expectedSolved = 300;
  if (rating >= 1800) expectedSolved = 500;
  if (rating >= 2000) expectedSolved = 800;
  if (rating >= 2200) expectedSolved = 1000;

  const ratio = solved / expectedSolved;
  // If ratio < 0.3, very suspicious. If > 0.8, looks normal.
  let score = 0;
  if (ratio < 0.15) score = 95;
  else if (ratio < 0.25) score = 85;
  else if (ratio < 0.4) score = 70;
  else if (ratio < 0.6) score = 50;
  else if (ratio < 0.8) score = 30;
  else score = 10;

  score = clamp(score, 0, 100);

  return {
    name: 'Rating vs. Problems Solved',
    score,
    weight: 0.20,
    severity: getSeverity(score),
    detail: `Rating ${Math.round(rating)} with only ${solved} problems solved (expected ~${expectedSolved}+ for this rating). Ratio: ${(ratio * 100).toFixed(0)}%.`,
  };
}

// ── Dimension 2: Rating Climb Speed ─────────────────────────────────
function analyzeRatingClimb(contest: ContestData): DimensionScore {
  const attended = contest.contestAttend || 1;
  const rating = contest.contestRating || 0;

  // Rating per contest. Typical: ~20-30 per contest for good players
  // Suspicious: >100 per contest, Very suspicious: >200
  const ratingPerContest = rating > 1500 ? (rating - 1500) / attended : 0;

  let score = 0;
  if (attended <= 3 && rating >= 1700) score = 100; // Stricter: 1800 -> 1700
  else if (attended <= 5 && rating >= 1800) score = 90;
  else if (attended <= 10 && rating >= 1900) score = 75;
  else if (ratingPerContest > 150) score = 85;
  else if (ratingPerContest > 80) score = 65;
  else if (ratingPerContest > 40) score = 45;
  else score = 15;

  score = clamp(score, 0, 100);

  return {
    name: 'Rating Climb Speed',
    score,
    weight: 0.15,
    severity: getSeverity(score),
    detail: `Reached ${Math.round(rating)} rating in just ${attended} contest(s). Gain: ~${Math.round(ratingPerContest)} rating per contest. Typical users take 30-50+ contests to reach Knight.`,
  };
}

// ── Dimension 3: Hard Problem Ratio ─────────────────────────────────
function analyzeHardRatio(stats: LeetCodeStats, contest: ContestData): DimensionScore {
  const rating = contest.contestRating || 0;
  const hardSolved = stats.hardSolved || 0;

  // Expected hard problems for a rating level
  let expectedHard = 5;
  if (rating >= 1600) expectedHard = 30;
  if (rating >= 1800) expectedHard = 80;
  if (rating >= 2000) expectedHard = 150;
  if (rating >= 2200) expectedHard = 250;

  const ratio = hardSolved / expectedHard;

  let score = 0;
  if (ratio < 0.1) score = 95;
  else if (ratio < 0.2) score = 80;
  else if (ratio < 0.35) score = 65;
  else if (ratio < 0.5) score = 45;
  else if (ratio < 0.75) score = 25;
  else score = 10;

  score = clamp(score, 0, 100);

  // Check for Q4 solves in contests (solved all 4 problems)
  const q4Solves = (contest.contestParticipation || []).filter(c => c.problemsSolved === c.totalProblems).length;
  if (q4Solves > 0 && hardSolved < 30) {
    score = Math.max(score, 90);
  }

  return {
    name: 'Hard Problem Deficit',
    score,
    weight: 0.15,
    severity: getSeverity(score),
    detail: `Only ${hardSolved} Hard problems solved (expected ~${expectedHard}+ for rating ${Math.round(rating)}). Q4 contest solves: ${q4Solves}.`,
  };
}

// ── Dimension 4: Acceptance Rate ────────────────────────────────────
function analyzeAcceptanceRate(stats: LeetCodeStats): DimensionScore {
  const rate = stats.acceptanceRate || 0;

  // Normal: 40-65%, Suspicious: 75+, Very suspicious: 85%+
  // AI solutions usually pass on first try
  let score = 0;
  if (rate >= 90) score = 100;
  else if (rate >= 80) score = 85;
  else if (rate >= 70) score = 60;
  else if (rate >= 65) score = 40;
  else score = 10;

  score = clamp(score, 0, 100);

  return {
    name: 'Acceptance Rate',
    score,
    weight: 0.15,
    severity: getSeverity(score),
    detail: `${rate.toFixed(1)}% acceptance rate. Typical competitive programmers: 40-65%. AI-assisted submissions often exceed 80-90%.`,
  };
}

// ── Dimension 5: Skill Variance ─────────────────────────────────────
function analyzeSkillVariance(stats: LeetCodeStats, contest: ContestData): DimensionScore {
  const easySolved = stats.easySolved || 0;
  const hardSolved = stats.hardSolved || 0;
  const totalSolved = stats.totalSolved || 1;
  const contestRating = contest.contestRating || 0;

  // Ratio of easy to hard — if someone solves lots of easy + some hard but low total, suspicious
  const easyRatio = easySolved / totalSolved;
  const hardRatio = hardSolved / totalSolved;

  let score = 0;
  // High rating but solving mostly easy problems = skill gap
  if (contestRating >= 1700 && easyRatio > 0.35 && hardRatio < 0.2) {
    score = 75;
  } else if (contestRating >= 1600 && easyRatio > 0.4) {
    score = 55;
  } else if (easyRatio > 0.5 && contestRating >= 1500) {
    score = 45;
  } else {
    score = 15;
  }

  score = clamp(score, 0, 100);

  return {
    name: 'Skill Level Variance',
    score,
    weight: 0.10,
    severity: getSeverity(score),
    detail: `Easy: ${easySolved} (${(easyRatio * 100).toFixed(0)}%), Hard: ${hardSolved} (${(hardRatio * 100).toFixed(0)}%) of ${totalSolved} total. High-rated users with mostly Easy solves suggest practice doesn't match contest ability.`,
  };
}

// ── Dimension 6: Contest Performance Consistency ────────────────────
function analyzeContestConsistency(contest: ContestData): DimensionScore {
  const entries = contest.contestParticipation || [];
  if (entries.length < 2) {
    return {
      name: 'Contest Consistency',
      score: 30,
      weight: 0.10,
      severity: 'normal',
      detail: `Only ${entries.length} contest(s) attended — insufficient data for consistency analysis.`,
    };
  }

  const solves = entries.map(e => e.problemsSolved);
  const avg = solves.reduce((a, b) => a + b, 0) / solves.length;
  const variance = solves.reduce((a, b) => a + (b - avg) ** 2, 0) / solves.length;
  const stdDev = Math.sqrt(variance);

  // High variance in performance is suspicious (sometimes 2/4, sometimes 4/4)
  let score = 0;
  if (stdDev > 1.0) score = 60;
  else if (stdDev > 0.7) score = 40;
  else score = 15;

  // Check for any 4/4 contest
  const perfectContests = solves.filter(s => s === 4).length;
  if (perfectContests > 0 && solves.some(s => s <= 2)) {
    score = Math.max(score, 70);
  }

  score = clamp(score, 0, 100);

  return {
    name: 'Contest Consistency',
    score,
    weight: 0.10,
    severity: getSeverity(score),
    detail: `Problems solved per contest: [${solves.join(', ')}]. Std deviation: ${stdDev.toFixed(2)}. Perfect contests (4/4): ${perfectContests}. Inconsistent performance suggests external help in some contests.`,
  };
}

// ── Dimension 7: Activity Bursts ────────────────────────────────────
function analyzeSubmissionBursts(stats: LeetCodeStats): DimensionScore {
  const calendar = stats.submissionCalendar || {};
  const timestamps = Object.keys(calendar);
  let maxSolvesInOneDay = 0;

  for (const ts of timestamps) {
    const count = calendar[ts];
    if (count > maxSolvesInOneDay) maxSolvesInOneDay = count;
  }

  // solving > 20 problems in a single day is rare for normal users, unless easy.
  // solving > 40 is very suspicious.
  let score = 0;
  if (maxSolvesInOneDay > 50) score = 85;
  else if (maxSolvesInOneDay > 30) score = 60;
  else if (maxSolvesInOneDay > 15) score = 30;
  else score = 10;

  score = clamp(score, 0, 100);

  return {
    name: 'Submission Activity Bursts',
    score,
    weight: 0.15,
    severity: getSeverity(score),
    detail: `Max problems solved in one day: ${maxSolvesInOneDay}. High volume bursts (>30/day) can indicate batch-uploading solutions.`,
  };
}

// ── Main Analysis ───────────────────────────────────────────────────
function generateFindings(dimensions: DimensionScore[], stats: LeetCodeStats, contest: ContestData): Finding[] {
  const findings: Finding[] = [];
  const rating = contest.contestRating || 0;
  const attended = contest.contestAttend || 0;

  if (attended <= 5 && rating >= 1800) {
    findings.push({
      title: 'Impossibly Fast Rating Climb',
      description: `Reached ${Math.round(rating)} rating (Knight) in only ${attended} contests. This typically takes 30-50+ contests of consistent performance.`,
      severity: 'critical',
    });
  }

  const q4Solves = (contest.contestParticipation || []).filter(c => c.problemsSolved === c.totalProblems).length;
  if (q4Solves > 0 && stats.hardSolved < 30) {
    findings.push({
      title: 'Q4 Solve with Minimal Hard Practice',
      description: `Solved all 4 contest problems (including Q4/hardest) despite having only ${stats.hardSolved} Hard problems solved total. Q4 problems typically require 100+ Hard problem practice.`,
      severity: 'critical',
    });
  }

  if (stats.acceptanceRate >= 78) {
    findings.push({
      title: 'Abnormally High Acceptance Rate',
      description: `${stats.acceptanceRate.toFixed(1)}% acceptance rate — nearly every submission accepted on first try. Typical range: 40-65%. AI tools generate correct solutions on first attempt.`,
      severity: 'suspicious',
    });
  }

  if (stats.totalSolved < 200 && rating >= 1700) {
    findings.push({
      title: 'Low Practice Volume for Rating',
      description: `Only ${stats.totalSolved} problems solved, but contest rating is ${Math.round(rating)}. Users at this rating typically have 500+ problems solved.`,
      severity: 'critical',
    });
  }

  const easyRatio = (stats.easySolved || 0) / (stats.totalSolved || 1);
  if (easyRatio > 0.35 && rating >= 1700) {
    findings.push({
      title: 'Skill Gap Between Practice and Contests',
      description: `${(easyRatio * 100).toFixed(0)}% of solved problems are Easy difficulty, yet contest performance is elite-level. Practice pattern suggests beginner level but contest results suggest expert.`,
      severity: 'suspicious',
    });
  }

  if (attended < 3 && rating > 0) {
    findings.push({
      title: 'Insufficient Contest History',
      description: `Only ${attended} contest(s) attended — too few data points for high-confidence analysis. Consider re-evaluating after more contests.`,
      severity: 'suspicious',
    });
  }

  if (findings.length === 0) {
    findings.push({
      title: 'No Major Red Flags Detected',
      description: 'The profile statistics appear consistent with genuine competitive programming practice.',
      severity: 'normal',
    });
  }

  return findings;
}

function getVerdict(score: number): string {
  if (score >= 85) return 'Very High likelihood of AI assistance';
  if (score >= 70) return 'High likelihood of AI assistance';
  if (score >= 50) return 'Moderate suspicion of AI assistance';
  if (score >= 30) return 'Low suspicion — likely genuine';
  return 'No suspicion — profile appears genuine';
}

export function analyzeProfile(
  profile: LeetCodeProfile,
  stats: LeetCodeStats,
  contest: ContestData
): AnalysisReport {
  const dimensions: DimensionScore[] = [
    analyzeRatingVsProblems(stats, contest),
    analyzeRatingClimb(contest),
    analyzeHardRatio(stats, contest),
    analyzeAcceptanceRate(stats),
    analyzeSkillVariance(stats, contest),
    analyzeContestConsistency(contest),
    analyzeSubmissionBursts(stats),
  ];

  const overallScore = Math.round(
    dimensions.reduce((sum, d) => sum + d.score * d.weight, 0)
  );

  const findings = generateFindings(dimensions, stats, contest);

  return {
    username: profile.username,
    profile,
    stats,
    contest,
    overallScore: clamp(overallScore, 0, 100),
    verdict: getVerdict(overallScore),
    dimensions,
    findings,
    generatedAt: new Date().toISOString(),
  };
}
