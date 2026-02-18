
const LEETCODE_API_ENDPOINT = 'https://leetcode.com/graphql';

// Queries
const QUERY_PROFILE = `
  query userPublicProfile($username: String!) {
    matchedUser(username: $username) {
      username
      profile {
        realName
        userAvatar
        school
        company
        countryName
        aboutMe
        skillTags
        reputation
        ranking
      }
      twitterUrl
      linkedinUrl
      githubUrl
    }
  }
`;

const QUERY_STATS = `
  query skillStats($username: String!) {
    matchedUser(username: $username) {
      submitStats: submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
          submissions
        }
      }
      submissionCalendar
    }
    allQuestionsCount {
      difficulty
      count
    }
  }
`;

const QUERY_CONTEST = `
  query userContestRankingInfo($username: String!) {
    userContestRanking(username: $username) {
      attendedContestsCount
      rating
      globalRanking
      topPercentage
      badge {
        name
      }
    }
    userContestRankingHistory(username: $username) {
      attended
      rating
      ranking
      trendDirection
      problemsSolved
      totalProblems
      finishTimeInSeconds
      contest {
        title
        startTime
      }
    }
  }
`;

import { NextRequest, NextResponse } from 'next/server';
import { analyzeProfile } from '@/lib/analyzer';
import { 
  LeetCodeProfile, 
  LeetCodeStats, 
  ContestData, 
  GraphQLResponse, 
  MatchedUser, 
  UserProfileDTO, 
  UserStatsDTO, 
  AllQuestionsCountDTO, 
  ContestRankingDTO,
  StatCount
} from '@/lib/types';

async function fetchGraphQL<T>(query: string, variables: unknown): Promise<GraphQLResponse<T>> {
  const res = await fetch(LEETCODE_API_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Referer': 'https://leetcode.com',
    },
    body: JSON.stringify({ query, variables }),
    cache: 'no-store',
  });
  
  if (!res.ok) throw new Error(`GraphQL Error: ${res.status}`);
  return res.json();
}

export async function POST(req: NextRequest) {
  try {
    const { username } = await req.json();
    if (!username) return NextResponse.json({ error: 'Username required' }, { status: 400 });

    const cleanUsername = username.trim();

    // Fetch all data in parallel
    const [profileData, statsData, contestData] = await Promise.all([
      fetchGraphQL<MatchedUser<UserProfileDTO>>(QUERY_PROFILE, { username: cleanUsername }),
      fetchGraphQL<MatchedUser<UserStatsDTO> & AllQuestionsCountDTO>(QUERY_STATS, { username: cleanUsername }),
      fetchGraphQL<ContestRankingDTO>(QUERY_CONTEST, { username: cleanUsername }),
    ]);

    // Validate existence
    if (!profileData.data?.matchedUser) {
       return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { matchedUser: user } = profileData.data;
    const statsUser = statsData.data?.matchedUser;
    const contest = contestData.data;

    // --- MAP PROFILE ---
    const profile: LeetCodeProfile = {
      username: user.username,
      name: user.profile.realName || user.username,
      birthday: '', // Not public
      avatar: user.profile.userAvatar,
      ranking: user.profile.ranking,
      reputation: user.profile.reputation,
      gitHub: user.githubUrl,
      twitter: user.twitterUrl,
      linkedIN: user.linkedinUrl,
      website: [],
      country: user.profile.countryName,
      company: user.profile.company,
      school: user.profile.school,
      skillTags: user.profile.skillTags || [],
      about: user.profile.aboutMe,
    };

    // --- MAP STATS ---
    const ac = statsUser?.submitStats.acSubmissionNum || [];
    const total = statsData.data?.allQuestionsCount || [];
    
    const getCount = (list: { difficulty: string; count: number }[], diff: string) => 
      list.find((x) => x.difficulty === diff)?.count || 0;
    
    // Calculate Acceptance Rate
    const all = ac.find((x) => x.difficulty === 'All');
    let acceptanceRate = 0;
    if (all && all.submissions > 0) {
      acceptanceRate = (all.count / all.submissions) * 100;
    }

    const leetCodeStats: LeetCodeStats = {
      status: 'success',
      totalSolved: getCount(ac, 'All'),
      totalQuestions: getCount(total, 'All'),
      easySolved: getCount(ac, 'Easy'),
      totalEasy: getCount(total, 'Easy'),
      mediumSolved: getCount(ac, 'Medium'),
      totalMedium: getCount(total, 'Medium'),
      hardSolved: getCount(ac, 'Hard'),
      totalHard: getCount(total, 'Hard'),
      acceptanceRate,
      ranking: user.profile.ranking,
      contributionPoints: 0,
      reputation: user.profile.reputation,
      submissionCalendar: JSON.parse(statsUser?.submissionCalendar || '{}'),
    };

    // --- MAP CONTEST ---
    const cr = contest?.userContestRanking;
    const ch = contest?.userContestRankingHistory || [];
    
    // Filter out future contests or invalid ones if necessary, but history is usually past.
    // Filter: attended=true
    const participation = ch.filter((c) => c.attended).map((c) => ({
      attended: c.attended,
      rating: c.rating,
      ranking: c.ranking,
      trendDirection: c.trendDirection,
      problemsSolved: c.problemsSolved,
      totalProblems: c.totalProblems,
      finishTimeInSeconds: c.finishTimeInSeconds,
      contest: {
        title: c.contest?.title || 'Unknown Contest',
        startTime: c.contest?.startTime || 0,
      }
    }));

    const contestDataMap: ContestData = {
      contestAttend: cr?.attendedContestsCount || participation.length,
      contestRating: cr?.rating || 0,
      contestGlobalRanking: cr?.globalRanking || 0,
      contestTopPercentage: cr?.topPercentage || 0,
      contestBadges: cr?.badge || null,
      totalParticipants: 0, // Not available easily
      contestParticipation: participation.reverse(), // History is usually oldest first? Check order.
    };

    const report = analyzeProfile(profile, leetCodeStats, contestDataMap);
    return NextResponse.json(report);

  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Internal Server Error';
    console.error('GraphQL Failed:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
