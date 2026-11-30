export type SocialPlatform =
  | 'facebook'
  | 'youtube'
  | 'instagram'
  | 'tiktok'
  | 'discord'
  | 'twitch'
  | 'x'
  | 'whatsapp'
  | 'telegram'
  | 'website';

export type BadgeType =
  | 'top_player'
  | 'pro_gamer'
  | 'on_fire'
  | 'legend'
  | 'champion'
  | 'veteran';

export type VerificationStatus = 'pending' | 'approved' | 'rejected';

export interface UserAccount {
  uid: string;
  email: string;
  displayName: string;
  isSuspended: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GamerProfile {
  id: string;
  ownerId: string;
  username: string;
  displayName: string;
  country: string;
  countryCode: string;
  tagline: string;
  avatarUrl: string;
  coverUrl: string;
  bio: string;
  intro: string;
  gamingPassion: string;
  personalInterests: string;
  quote: string;
  mainGame: string;
  gamerId: string;
  gamingUsername: string;
  experience: string;
  favouriteGames: string;
  platform: string;
  achievementsSummary: string;
  gamingRole: string;
  isVerified: boolean;
  isPublic: boolean;
  isSuspended: boolean;
  profileViews: number;
  showCreatedDate: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SocialLinkItem {
  id: string;
  ownerId: string;
  profileId: string;
  platform: SocialPlatform;
  url: string;
  isPublic: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AchievementItem {
  id: string;
  ownerId: string;
  profileId: string;
  title: string;
  badgeType: BadgeType;
  description: string;
  awardedYear: string;
  isPublic: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VerificationRequest {
  id: string;
  ownerId: string;
  profileId: string;
  username: string;
  displayName: string;
  reason: string;
  proofLink: string;
  status: VerificationStatus;
  adminNote: string;
  reviewedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FullGamerBundle {
  profile: GamerProfile;
  socialLinks: SocialLinkItem[];
  achievements: AchievementItem[];
}

export const SOCIAL_PLATFORMS: {
  id: SocialPlatform;
  label: string;
  placeholder: string;
}[] = [
  { id: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/username' },
  { id: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@channel' },
  { id: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/username' },
  { id: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@username' },
  { id: 'discord', label: 'Discord', placeholder: 'https://discord.gg/invite' },
  { id: 'twitch', label: 'Twitch', placeholder: 'https://twitch.tv/username' },
  { id: 'x', label: 'X', placeholder: 'https://x.com/username' },
  { id: 'whatsapp', label: 'WhatsApp', placeholder: 'https://wa.me/1234567890' },
  { id: 'telegram', label: 'Telegram', placeholder: 'https://t.me/username' },
  { id: 'website', label: 'Website', placeholder: 'https://yourwebsite.com' },
];

export const BADGE_OPTIONS: { id: BadgeType; label: string; defaultTitle: string }[] = [
  { id: 'top_player', label: 'Golden Crown Shield', defaultTitle: 'Top Player' },
  { id: 'pro_gamer', label: 'Purple Star Crest', defaultTitle: 'Pro Gamer' },
  { id: 'on_fire', label: 'Blazing Flame', defaultTitle: 'On Fire' },
  { id: 'legend', label: 'Royal Diamond', defaultTitle: 'Legend' },
  { id: 'champion', label: 'Champions Trophy', defaultTitle: 'Champion' },
  { id: 'veteran', label: 'Emerald Veteran Medal', defaultTitle: 'Gaming Veteran' },
];

export const COUNTRIES: { name: string; code: string; flag: string }[] = [
  { name: 'Bangladesh', code: 'BD', flag: '🇧🇩' },
  { name: 'India', code: 'IN', flag: '🇮🇳' },
  { name: 'Pakistan', code: 'PK', flag: '🇵🇰' },
  { name: 'United States', code: 'US', flag: '🇺🇸' },
  { name: 'United Kingdom', code: 'GB', flag: '🇬🇧' },
  { name: 'Canada', code: 'CA', flag: '🇨🇦' },
  { name: 'Indonesia', code: 'ID', flag: '🇮🇩' },
  { name: 'Malaysia', code: 'MY', flag: '🇲🇾' },
  { name: 'Philippines', code: 'PH', flag: '🇵🇭' },
  { name: 'Brazil', code: 'BR', flag: '🇧🇷' },
  { name: 'Germany', code: 'DE', flag: '🇩🇪' },
  { name: 'France', code: 'FR', flag: '🇫🇷' },
  { name: 'Japan', code: 'JP', flag: '🇯🇵' },
  { name: 'South Korea', code: 'KR', flag: '🇰🇷' },
  { name: 'Saudi Arabia', code: 'SA', flag: '🇸🇦' },
  { name: 'United Arab Emirates', code: 'AE', flag: '🇦🇪' },
  { name: 'Turkey', code: 'TR', flag: '🇹🇷' },
  { name: 'Australia', code: 'AU', flag: '🇦🇺' },
  { name: 'Singapore', code: 'SG', flag: '🇸🇬' },
  { name: 'Nepal', code: 'NP', flag: '🇳🇵' },
  { name: 'Sri Lanka', code: 'LK', flag: '🇱🇰' },
  { name: 'Global', code: 'GL', flag: '🌍' },
];

export function getCountryFlag(countryCode?: string, countryName?: string): string {
  const byCode = COUNTRIES.find((c) => c.code.toUpperCase() === (countryCode || '').toUpperCase());
  if (byCode) return byCode.flag;
  const byName = COUNTRIES.find((c) => c.name.toLowerCase() === (countryName || '').toLowerCase());
  return byName ? byName.flag : '🌍';
}

// Synchronized verbatim with firebase-blueprint.json
export const BLUEPRINT_LIMITS = {
  usernameMin: 2,
  usernameMax: 32,
  usernamePattern: /^[a-z0-9_-]+$/,
  idPattern: /^[a-zA-Z0-9_-]+$/,
  displayNameMax: 60,
  countryMax: 60,
  countryCodeMax: 8,
  taglineMax: 140,
  avatarMax: 250000,
  coverMax: 350000,
  bioMax: 1500,
  introMax: 300,
  gamingPassionMax: 300,
  personalInterestsMax: 300,
  quoteMax: 160,
  mainGameMax: 80,
  gamerIdMax: 60,
  gamingUsernameMax: 60,
  experienceMax: 40,
  favouriteGamesMax: 200,
  platformMax: 80,
  achievementsSummaryMax: 200,
  gamingRoleMax: 80,
  urlMax: 500,
  urlPattern: /^https?:\/\/.+/,
  achievementTitleMax: 50,
  achievementDescMax: 200,
  awardedYearMax: 12,
  verificationReasonMin: 5,
  verificationReasonMax: 500,
};
