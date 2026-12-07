/**
 * ============================================================================
 * BLACKLIST // 50-GUILD CHALLENGE HUB — DAILY CONFIG
 * ============================================================================
 * Update this single file after each daily match upload!
 * Everything on the site (Hero stats, Progress Bar, Match Tracker, YouTube
 * Shorts links, and Social links) updates automatically from here.
 */

export interface MatchRoundHighlight {
  round: number;
  winner: 'BLACKLIST' | 'OPPONENT';
  highlight: string;
}

export interface DefeatedGuildMatch {
  id: string;
  day: number;
  dayLabel: string;
  guildName: string;
  guildUid: string;
  score: string;
  winType: 'clutch' | 'dominant' | 'sweep';
  mapMode: string;
  shortMapMode: string;
  headshotAccuracy: number;
  summary: string;
  shortTitle: string;
  youtubeShortUrl: string;
  featured?: boolean;
  bannerUrl?: string;
  mvpPlayer: string;
  mvpKills: number;
  rounds: MatchRoundHighlight[];
}

export const CHALLENGE_CONFIG = {
  // Formspree endpoint for Guild Challenge & Solo Trial forms
  formspreeEndpoint: 'https://formspree.io/f/xgayezkz',

  // Your Guild & Leader Info
  guildName: 'BLACKLIST!',
  guildUid: '3053263324',
  leaderName: 'BL MACRO !!',
  leaderUid: '2426972501',

  // Series Progress & Telemetry (update daily!)
  series: {
    seasonLabel: 'LIVE SERIES // SEASON 01',
    modeLabel: '4V4 CLASH SQUAD CUSTOMS',
    currentDay: 4,
    totalDays: 15,
    totalGuildsGoal: 50,
    wins: 4,
    losses: 0,
    nextSlotLabel: 'DAY 05 // OPEN',
    nextSlotTime: 'TONIGHT 9 PM',
  },

  // Official Social Links (shown in Footer)
  socials: {
    youtubeLabel: 'YOUTUBE // MACRO LIVE',
    youtubeUrl: 'https://www.youtube.com/@macro_amv',
    instagramLabel: 'INSTAGRAM // @MACRO_AMV',
    instagramUrl: 'https://www.instagram.com/macro_amv',
  },

  // Custom Banner for the Featured Latest Clash Card
  featuredMatchBanner: '/src/assets/images/bermuda_clash_banner_1796550020631.jpg',

  // Defeated Guilds List (add newest match at the top and set `featured: true` on the latest)
  defeatedGuilds: [
    {
      id: 'day-04-fedra',
      day: 4,
      dayLabel: 'DAY 04',
      guildName: 'FEDRA!',
      guildUid: '3062901844',
      score: '6 - 5 WIN',
      winType: 'clutch',
      mapMode: 'BERMUDA // 4V4 CUSTOM',
      shortMapMode: 'BERMUDA // 4V4',
      headshotAccuracy: 71,
      summary: 'Clutch 6-5 victory. Deciding final round won with 71% squad headshot accuracy.',
      shortTitle: 'DAY 04 // BLACKLIST vs FEDRA! (6 - 5 WIN)',
      youtubeShortUrl: 'https://www.youtube.com/shorts/C6JWdLh7n3A',
      featured: true,
      bannerUrl: '/src/assets/images/bermuda_clash_banner_1796550020631.jpg',
      mvpPlayer: 'BL×KIRA',
      mvpKills: 19,
      rounds: [
        { round: 1, winner: 'BLACKLIST', highlight: 'Double Desert Eagle one-tap opener at Clock Tower' },
        { round: 3, winner: 'OPPONENT', highlight: 'FEDRA! locks down Factory flank with double MP40' },
        { round: 7, winner: 'BLACKLIST', highlight: '1v2 gloo-wall clutch by BL×KIRA on Mill ridge' },
        { round: 11, winner: 'BLACKLIST', highlight: '71% squad headshot accuracy seals 6-5 final round' },
      ],
    },
    {
      id: 'day-03-1n-force',
      day: 3,
      dayLabel: 'DAY 03',
      guildName: '1n FORCE',
      guildUid: '3074519022',
      score: '6 - 3 WIN',
      winType: 'dominant',
      mapMode: 'BERMUDA // 4V4 CUSTOM',
      shortMapMode: 'BERMUDA // 4V4',
      headshotAccuracy: 69,
      summary: 'Dominant 6-3 win. Closed out in nine rounds with 69% squad headshot accuracy.',
      shortTitle: 'DAY 03 // BLACKLIST vs 1n FORCE (6 - 3 WIN)',
      youtubeShortUrl: 'https://www.youtube.com/shorts/E1m2cBZCB2I',
      mvpPlayer: 'BL×ZORO',
      mvpKills: 16,
      rounds: [
        { round: 2, winner: 'BLACKLIST', highlight: 'Fast rush across Pochinok rooftops in 24 seconds' },
        { round: 5, winner: 'OPPONENT', highlight: '1n FORCE wins sniper duel across Observatory' },
        { round: 8, winner: 'BLACKLIST', highlight: 'Triple UMP spray wipe by BL×ZORO' },
        { round: 9, winner: 'BLACKLIST', highlight: 'Clean 4v2 zone pinch closes series 6-3' },
      ],
    },
    {
      id: 'day-02-team-noida',
      day: 2,
      dayLabel: 'DAY 02',
      guildName: 'TEAM NOIDA',
      guildUid: '3088120491',
      score: '6 - 0 WIN',
      winType: 'sweep',
      mapMode: 'BERMUDA // 4V4 CUSTOM',
      shortMapMode: 'BERMUDA // 4V4',
      headshotAccuracy: 74,
      summary: 'Flawless 6-0 sweep. Zero rounds dropped with 74% squad headshot accuracy.',
      shortTitle: 'DAY 02 // BLACKLIST vs TEAM NOIDA (6 - 0 WIN)',
      youtubeShortUrl: 'https://www.youtube.com/shorts/9EzsHngMa5I',
      mvpPlayer: 'BL×VEX',
      mvpKills: 15,
      rounds: [
        { round: 1, winner: 'BLACKLIST', highlight: 'Instant 4-man wipe with zero squad deaths' },
        { round: 3, winner: 'BLACKLIST', highlight: 'BL×VEX hits consecutive M1887 flick headshots' },
        { round: 5, winner: 'BLACKLIST', highlight: 'Unbroken momentum through Mars Electric hold' },
        { round: 6, winner: 'BLACKLIST', highlight: 'Flawless 6-0 sweep locked in under 9 minutes' },
      ],
    },
    {
      id: 'day-01-fx-divine',
      day: 1,
      dayLabel: 'DAY 01',
      guildName: 'FX DIVINE',
      guildUid: '3091847210',
      score: '6 - 5 WIN',
      winType: 'clutch',
      mapMode: 'BERMUDA // 4V4 CUSTOM',
      shortMapMode: 'BERMUDA // 4V4',
      headshotAccuracy: 68,
      summary: 'Clutch 6-5 victory. Deciding final round won with 68% squad headshot accuracy.',
      shortTitle: 'DAY 01 // BLACKLIST vs FX DIVINE (6 - 5 WIN)',
      youtubeShortUrl: 'https://www.youtube.com/shorts/lHArbyV6ARc',
      mvpPlayer: 'BL×KIRA',
      mvpKills: 18,
      rounds: [
        { round: 1, winner: 'OPPONENT', highlight: 'FX DIVINE takes early lead in Peak opener' },
        { round: 6, winner: 'BLACKLIST', highlight: 'Full squad reset turns 2-4 deficit around' },
        { round: 10, winner: 'BLACKLIST', highlight: 'Back-to-back gloo breaks force match point' },
        { round: 11, winner: 'BLACKLIST', highlight: 'Final zone 1v1 clutched at 12 HP' },
      ],
    },
  ] satisfies DefeatedGuildMatch[],
};
