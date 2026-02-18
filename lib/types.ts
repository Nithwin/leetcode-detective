export interface LeetCodeProfile {
  username: string;
  name: string;
  birthday: string;
  avatar: string;
  ranking: number;
  reputation: number;
  gitHub: string | null;
  twitter: string | null;
  linkedIN: string | null;
  website: string[];
  country: string | null;
  company: string | null;
  school: string | null;
  skillTags: string[];
  about: string;
}

export interface SubmissionStat {
  difficulty: string;
  count: number;
  submissions: number;
}

export interface LeetCodeStats {
  status: string;
  totalSolved: number;
  totalQuestions: number;
  easySolved: number;
  totalEasy: number;
  mediumSolved: number;
  totalMedium: number;
  hardSolved: number;
  totalHard: number;
  acceptanceRate: number;
  ranking: number;
  contributionPoints: number;
  reputation: number;
  submissionCalendar: Record<string, number>;
}

export interface ContestEntry {
  attended: boolean;
  rating: number;
  ranking: number;
  trendDirection: string;
  problemsSolved: number;
  totalProblems: number;
  finishTimeInSeconds: number;
  contest: {
    title: string;
    startTime: number;
  };
}

export interface ContestData {
  contestAttend: number;
  contestRating: number;
  contestGlobalRanking: number;
  totalParticipants: number;
  contestTopPercentage: number;
  contestBadges: { name: string } | null;
  contestParticipation: ContestEntry[];
}

export type Severity = 'critical' | 'suspicious' | 'normal';

export interface Finding {
  title: string;
  description: string;
  severity: Severity;
}

export interface DimensionScore {
  name: string;
  score: number; // 0-100
  weight: number;
  severity: Severity;
  detail: string;
}

export interface AnalysisReport {
  username: string;
  profile: LeetCodeProfile;
  stats: LeetCodeStats;
  contest: ContestData;
  overallScore: number; // 0-100 confidence of AI usage
  verdict: string;
  dimensions: DimensionScore[];
  findings: Finding[];
  generatedAt: string;
}

export interface LeetCodeV2Stats {
  numAcceptedQuestions: { difficulty: string; count: number }[];
  numFailedQuestions: { difficulty: string; count: number }[];
  numUntouchedQuestions: { difficulty: string; count: number }[];
}

// GraphQL DTOs
export interface GraphQLResponse<T> {
  data?: T;
  errors?: { message: string }[];
}

export interface MatchedUser<T> {
  matchedUser: T;
}

export interface UserProfileDTO {
  username: string;
  githubUrl: string | null;
  twitterUrl: string | null;
  linkedinUrl: string | null;
  profile: {
    realName: string;
    userAvatar: string;
    school: string | null;
    company: string | null;
    countryName: string | null;
    aboutMe: string;
    skillTags: string[];
    reputation: number;
    ranking: number;
  };
}

export interface StatCount {
  difficulty: string;
  count: number;
  submissions: number;
}

export interface UserStatsDTO {
  submitStats: {
    acSubmissionNum: StatCount[];
  };
  submissionCalendar: string;
}

export interface AllQuestionsCountDTO {
  allQuestionsCount: {
    difficulty: string;
    count: number;
  }[];
}

export interface ContestRankingDTO {
  userContestRanking: {
    attendedContestsCount: number;
    rating: number;
    globalRanking: number;
    topPercentage: number;
    badge: { name: string } | null;
  } | null;
  userContestRankingHistory: {
    attended: boolean;
    rating: number;
    ranking: number;
    trendDirection: string;
    problemsSolved: number;
    totalProblems: number;
    finishTimeInSeconds: number;
    contest: {
      title: string;
      startTime: number;
    };
  }[];
}
