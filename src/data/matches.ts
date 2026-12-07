import { CHALLENGE_CONFIG, DefeatedGuildMatch } from '@/challenge.config';

export type MatchRecord = DefeatedGuildMatch;

export const GUILD_UID = CHALLENGE_CONFIG.guildUid;
export const TOTAL_GUILDS = CHALLENGE_CONFIG.series.totalGuildsGoal;
export const TOTAL_DAYS = CHALLENGE_CONFIG.series.totalDays;
export const CURRENT_DAY = CHALLENGE_CONFIG.series.currentDay;
export const FEATURED_BANNER_URL = CHALLENGE_CONFIG.featuredMatchBanner;
export const FORMSPREE_ENDPOINT = CHALLENGE_CONFIG.formspreeEndpoint;

export const MATCHES: MatchRecord[] = CHALLENGE_CONFIG.defeatedGuilds;

export interface SubmissionEntry {
  id: string;
  ticketCode: string;
  type: 'challenge' | 'trial';
  primaryId: string;
  secondaryId: string;
  contactHandle: string;
  matchMode?: 'MAC' | 'NORMAL';
  role?: string;
  screenshotName?: string;
  createdAt: string;
}
