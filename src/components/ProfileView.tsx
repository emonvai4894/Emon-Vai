import React, { useState } from 'react';
import {
  Award,
  Calendar,
  Check,
  Copy,
  Crown,
  Flame,
  Gamepad2,
  Heart,
  Link2,
  MapPin,
  MonitorSmartphone,
  Quote,
  Share2,
  Shield,
  Sparkles,
  User as UserIcon,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { isValidSafeExternalUrl, isValidSafeMediaSrc } from '../lib/validation';
import {
  FullGamerBundle,
  getCountryFlag,
  SOCIAL_PLATFORMS,
} from '../types/gamer';
import {
  SocialPlatformIcon,
  VerifiedCheckBadge,
} from './BrandIcons';

interface ProfileViewProps {
  bundle: FullGamerBundle;
  isOwnProfile: boolean;
  onEditClick?: () => void;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function ProfileView({ bundle, isOwnProfile, onEditClick }: ProfileViewProps) {
  const { profile, socialLinks } = bundle;
  const [bioExpanded, setBioExpanded] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [coverError, setCoverError] = useState(false);

  const flag = getCountryFlag(profile.countryCode, profile.country);
  const publicUrlDisplay = `https://gamerbio.com/@${profile.username}`;
  const liveShareUrl = `${window.location.origin}/@${profile.username}`;

  const bioText = profile.bio || profile.intro || '';
  const isLongBio = bioText.length > 135;
  const visibleBio = bioExpanded || !isLongBio ? bioText : `${bioText.slice(0, 135).trim()}...`;

  const gamingInfoRows = [
    {
      label: 'Main Game',
      value: profile.mainGame,
      icon: Crown,
      iconColor: 'text-amber-500',
    },
    {
      label: 'Carrom ID',
      value: profile.gamerId,
      icon: UserIcon,
      iconColor: 'text-green-600',
      mono: true,
    },
    {
      label: 'Games',
      value: profile.favouriteGames,
      icon: Gamepad2,
      iconColor: 'text-blue-600',
    },
    {
      label: 'Experience',
      value: profile.experience,
      icon: Calendar,
      iconColor: 'text-green-600',
    },
    {
      label: 'Location',
      value: profile.country ? `${profile.country} ${flag}` : '',
      icon: MapPin,
      iconColor: 'text-green-600',
    },
  ].filter((row) => Boolean(row.value && row.value.trim()));

  const hasSetupCard = Boolean(
    profile.gamingUsername || profile.platform || profile.gamingRole
  );
  const hasPassionCard = Boolean(
    profile.favouriteGames || profile.gamingPassion || profile.personalInterests
  );
  const hasCareerCard = Boolean(profile.achievementsSummary || profile.personalInterests);

  const visibleSocialLinks = socialLinks.filter((s) => isValidSafeExternalUrl(s.url));

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${profile.displayName} (@${profile.username}) — GAMER BIO`,
          text: profile.tagline || `Check out ${profile.displayName}'s Gamer Bio profile!`,
          url: liveShareUrl,
        });
        return;
      } catch {
        // Fallback to modal
      }
    }
    setShareModalOpen(true);
  };

  const handleCopyLink = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const hasValidCover = !coverError && isValidSafeMediaSrc(profile.coverUrl);
  const hasValidAvatar = !avatarError && isValidSafeMediaSrc(profile.avatarUrl);

  return (
    <MotionConfig reducedMotion="user">
      <main className="max-w-4xl mx-auto px-2.5 sm:px-5 pt-3 sm:pt-5 pb-6 space-y-2.5 sm:space-y-3.5">
        {/* 1. PROFILE HERO CARD — Smooth Scale & Spring Avatar Reveal */}
        <motion.section
          initial={{ opacity: 0, y: 14, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.42, ease: EASE_OUT }}
          className="gamer-card overflow-hidden"
        >
          {/* Cover Banner with gentle zoom-settle */}
          <div className="relative h-28 sm:h-44 md:h-48 bg-gradient-to-br from-slate-900 via-emerald-950 to-green-900 overflow-hidden">
            {hasValidCover ? (
              <motion.img
                initial={{ scale: 1.08, opacity: 0.85 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.65, ease: EASE_OUT }}
                src={profile.coverUrl}
                alt={`${profile.displayName} gaming cover`}
                referrerPolicy="no-referrer"
                onError={() => setCoverError(true)}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-r from-slate-900 via-green-900 to-emerald-700">
                <Gamepad2 className="w-10 h-10 text-white/20" />
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />

            {/* Smooth White Wave at Bottom Edge */}
            <svg
              viewBox="0 0 1440 120"
              preserveAspectRatio="none"
              className="absolute bottom-0 left-0 w-full h-10 sm:h-16 pointer-events-none"
              aria-hidden="true"
            >
              <path
                d="M0,112 C130,108 220,24 370,24 C550,24 680,112 960,116 L1440,117 L1440,120 L0,120 Z"
                fill="#FFFFFF"
              />
            </svg>
          </div>

          {/* Profile Identity Row */}
          <div className="px-3 sm:px-6 pb-3 sm:pb-4 relative bg-white">
            <div className="flex items-start gap-2.5 sm:gap-4">
              {/* Circular Avatar with Spring Pop & Hover Lift */}
              <motion.div
                initial={{ scale: 0.72, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.08 }}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="relative w-[76px] h-[76px] sm:w-[112px] sm:h-[112px] -mt-10 sm:-mt-16 shrink-0 z-10 cursor-pointer"
              >
                <div className="w-full h-full rounded-full p-0.5 sm:p-1 bg-white ring-2 ring-green-600 shadow-md overflow-hidden">
                  {hasValidAvatar ? (
                    <img
                      src={profile.avatarUrl}
                      alt={profile.displayName}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarError(true)}
                      className="w-full h-full rounded-full object-cover object-top bg-emerald-50"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-green-50 text-green-700 flex items-center justify-center font-display text-xl sm:text-3xl font-bold">
                      {profile.displayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                {profile.isVerified && (
                  <motion.div
                    initial={{ scale: 0, rotate: -25 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 0.25 }}
                    className="absolute bottom-0 right-0 bg-white rounded-full p-0.5 shadow-sm"
                    title="Verified Gamer"
                  >
                    <VerifiedCheckBadge className="w-5 h-5 sm:w-7 sm:h-7" />
                  </motion.div>
                )}
              </motion.div>

              {/* Name, Username, Country + Small Share Button */}
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, ease: EASE_OUT, delay: 0.12 }}
                className="flex-1 min-w-0 pt-1 sm:pt-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 flex-wrap">
                      <h1 className="font-display text-[15.5px] sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug break-words">
                        {profile.displayName}
                      </h1>
                      {profile.isVerified && (
                        <VerifiedCheckBadge className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 shrink-0" />
                      )}
                    </div>

                    <p className="text-green-600 font-semibold text-[11.5px] sm:text-sm leading-tight truncate mt-0.5">
                      @{profile.username}
                    </p>

                    {profile.country && (
                      <div className="flex items-center gap-1 text-[10.5px] sm:text-xs text-slate-700 font-medium mt-0.5">
                        <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-700 shrink-0" />
                        <span className="truncate">{profile.country}</span>
                        <span aria-hidden="true" className="text-[11px] sm:text-sm leading-none shrink-0">
                          {flag}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Extra-Compact Share Button with Tactile Press */}
                  <div className="flex items-center gap-1 shrink-0 pt-0.5">
                    {isOwnProfile && onEditClick && (
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.93 }}
                        onClick={onEditClick}
                        className="h-6 sm:h-7 px-2 sm:px-2.5 rounded-full bg-green-600 hover:bg-green-700 text-white text-[9.5px] sm:text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Edit
                      </motion.button>
                    )}
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.93 }}
                      onClick={handleShare}
                      className="h-6 sm:h-7 inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 rounded-full border border-green-600/75 bg-white hover:bg-green-50 text-slate-800 text-[9.5px] sm:text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer shadow-xs"
                    >
                      <Share2 className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-slate-800" />
                      <span>Share</span>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </div>

            {profile.tagline && (
              <motion.p
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE_OUT, delay: 0.18 }}
                className="mt-2 text-[11px] sm:text-sm text-slate-800 font-medium leading-snug"
              >
                {profile.tagline}
              </motion.p>
            )}
          </div>
        </motion.section>

        {/* 2. ABOUT ME & GAMING INFORMATION — Opposing Side-Slide Entrances */}
        <div className="grid grid-cols-2 gap-2 sm:gap-3.5 items-stretch">
          {/* ABOUT ME — Left Slide-In + Floating Quote */}
          <motion.section
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.42, ease: EASE_OUT, delay: 0.12 }}
            whileHover={{ y: -2 }}
            className="gamer-card p-2.5 sm:p-5 flex flex-col justify-between min-w-0 transition-shadow hover:shadow-md"
          >
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-3">
                <motion.div
                  whileHover={{ rotate: [0, -8, 8, 0] }}
                  transition={{ duration: 0.35 }}
                  className="w-5 h-5 sm:w-7 sm:h-7 rounded-md sm:rounded-lg bg-green-50 text-green-600 flex items-center justify-center shrink-0"
                >
                  <UserIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </motion.div>
                <h2 className="font-display text-[12.5px] sm:text-base font-bold text-slate-900 truncate">
                  About Me
                </h2>
              </div>

              {bioText ? (
                <div className="space-y-1">
                  <p className="text-[10.5px] sm:text-[13.5px] text-slate-700 leading-snug sm:leading-relaxed whitespace-pre-line break-words">
                    {visibleBio}
                  </p>
                  {isLongBio && (
                    <button
                      type="button"
                      onClick={() => setBioExpanded((prev) => !prev)}
                      className="text-[10px] sm:text-xs font-semibold text-green-700 hover:text-green-800 cursor-pointer"
                    >
                      {bioExpanded ? 'Show Less' : 'Read More'}
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-[10.5px] sm:text-xs text-slate-500">No biography added yet.</p>
              )}
            </div>

            {profile.quote && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.38, ease: EASE_OUT, delay: 0.28 }}
                whileHover={{ scale: 1.02 }}
                className="mt-2 sm:mt-3.5 bg-[#ECFDF5] border border-green-100 rounded-full sm:rounded-2xl px-2.5 py-1.5 sm:px-3.5 sm:py-2 flex items-center gap-1.5 sm:gap-2"
              >
                <Quote className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-green-600 shrink-0 fill-green-600" />
                <p className="text-[10px] sm:text-[13px] font-semibold text-slate-800 leading-tight truncate">
                  {profile.quote}
                </p>
              </motion.div>
            )}
          </motion.section>

          {/* GAMING INFORMATION — Right Slide-In + Staggered Info Rows */}
          <motion.section
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.42, ease: EASE_OUT, delay: 0.16 }}
            whileHover={{ y: -2 }}
            className="gamer-card p-2.5 sm:p-5 min-w-0 transition-shadow hover:shadow-md"
          >
            <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-3">
              <motion.div
                whileHover={{ rotate: 12, scale: 1.08 }}
                transition={{ type: 'spring', stiffness: 300, damping: 16 }}
                className="w-5 h-5 sm:w-7 sm:h-7 rounded-md sm:rounded-lg bg-green-50 text-green-600 flex items-center justify-center shrink-0"
              >
                <Gamepad2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </motion.div>
              <h2 className="font-display text-[12.5px] sm:text-base font-bold text-slate-900 truncate">
                Gaming Information
              </h2>
            </div>

            {gamingInfoRows.length > 0 ? (
              <div className="space-y-1.5 sm:space-y-2.5">
                {gamingInfoRows.map((row, idx) => {
                  const Icon = row.icon;
                  return (
                    <motion.div
                      key={row.label}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, ease: EASE_OUT, delay: 0.22 + idx * 0.045 }}
                      whileHover={{ x: 3 }}
                      className="flex items-start gap-1.5 sm:gap-2 text-[10px] sm:text-[13px] leading-tight sm:leading-snug"
                    >
                      <Icon className={`w-3 h-3 sm:w-4 sm:h-4 mt-0.5 shrink-0 ${row.iconColor}`} />
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold text-slate-800">{row.label}</span>
                        <span className="text-slate-400 mx-0.5 sm:mx-1">:</span>
                        <span
                          className={`text-slate-700 font-medium break-words ${
                            row.mono ? 'font-mono tabular-nums text-[9.5px] sm:text-[12.5px]' : ''
                          }`}
                        >
                          {row.value}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <p className="text-[10.5px] sm:text-xs text-slate-500">No gaming details added yet.</p>
            )}
          </motion.section>
        </div>

        {/* 3. SOCIAL MEDIA LINKS — Card Zoom-In + Staggered Spring Tile Bounce */}
        <motion.section
          initial={{ opacity: 0, y: 14, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.42, ease: EASE_OUT, delay: 0.2 }}
          className="gamer-card p-2.5 sm:p-5"
        >
          <div className="flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-3">
            <motion.div
              whileHover={{ rotate: 45 }}
              transition={{ type: 'spring', stiffness: 280, damping: 16 }}
              className="w-5 h-5 sm:w-7 sm:h-7 rounded-md sm:rounded-lg bg-green-50 text-green-600 flex items-center justify-center shrink-0"
            >
              <Link2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </motion.div>
            <h2 className="font-display text-[13px] sm:text-base font-bold text-slate-900">
              Social Media Links
            </h2>
          </div>

          {visibleSocialLinks.length > 0 ? (
            <div
              className={`grid gap-1 sm:gap-2.5 ${
                visibleSocialLinks.length <= 4 ? 'grid-cols-4 sm:grid-cols-8' : 'grid-cols-8'
              }`}
            >
              {visibleSocialLinks.map((link, idx) => {
                const meta = SOCIAL_PLATFORMS.find((p) => p.id === link.platform);
                const label = meta?.label || link.platform;
                return (
                  <motion.a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, y: 12, scale: 0.84 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 280,
                      damping: 20,
                      delay: 0.24 + idx * 0.038,
                    }}
                    whileHover={{ y: -4, scale: 1.07 }}
                    whileTap={{ scale: 0.92 }}
                    className="gamer-tile py-1.5 px-0.5 sm:py-2.5 sm:px-2 flex flex-col items-center justify-center gap-1 sm:gap-1.5 hover:border-green-300 hover:shadow-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 min-w-0"
                  >
                    <SocialPlatformIcon
                      platform={link.platform}
                      className="w-5 h-5 sm:w-7 sm:h-7 shrink-0"
                    />
                    <span
                      className={`text-[7.5px] sm:text-[11px] font-semibold truncate max-w-full leading-none tracking-tight sm:tracking-normal ${
                        link.platform === 'whatsapp' ? 'text-green-600' : 'text-slate-700'
                      }`}
                    >
                      {label}
                    </span>
                  </motion.a>
                );
              })}
            </div>
          ) : (
            <p className="text-[11px] sm:text-sm text-slate-500">No social media links added yet.</p>
          )}
        </motion.section>

        {/* 4. SEPARATE INFO CARDS — Distinct Tilt/Rise Animations */}
        {(hasSetupCard || hasPassionCard) && (
          <div className="grid grid-cols-2 gap-2 sm:gap-3.5 items-stretch">
            {/* Card A: Setup & Role — Upward Tilt Reveal */}
            {hasSetupCard && (
              <motion.section
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 220, damping: 22, delay: 0.28 }}
                whileHover={{ y: -3 }}
                className="gamer-card p-2.5 sm:p-5 min-w-0 transition-shadow hover:shadow-md"
              >
                <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-3">
                  <motion.div
                    whileHover={{ scale: 1.12, rotate: -6 }}
                    className="w-5 h-5 sm:w-7 sm:h-7 rounded-md sm:rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0"
                  >
                    <MonitorSmartphone className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </motion.div>
                  <h2 className="font-display text-[12.5px] sm:text-base font-bold text-slate-900 truncate">
                    Setup & Role
                  </h2>
                </div>

                <div className="space-y-1.5 sm:space-y-2 text-[10px] sm:text-[13px] leading-tight sm:leading-snug">
                  {profile.gamingUsername && (
                    <motion.div
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.34 }}
                      whileHover={{ x: 2 }}
                      className="flex items-start gap-1.5 sm:gap-2"
                    >
                      <Gamepad2 className="w-3 h-3 sm:w-4 sm:h-4 mt-0.5 text-blue-600 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold text-slate-800">In-Game Name</span>
                        <span className="text-slate-400 mx-0.5 sm:mx-1">:</span>
                        <span className="text-slate-700 font-medium break-words">
                          {profile.gamingUsername}
                        </span>
                      </div>
                    </motion.div>
                  )}
                  {profile.platform && (
                    <motion.div
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.39 }}
                      whileHover={{ x: 2 }}
                      className="flex items-start gap-1.5 sm:gap-2"
                    >
                      <MonitorSmartphone className="w-3 h-3 sm:w-4 sm:h-4 mt-0.5 text-green-600 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold text-slate-800">Platform</span>
                        <span className="text-slate-400 mx-0.5 sm:mx-1">:</span>
                        <span className="text-slate-700 font-medium break-words">
                          {profile.platform}
                        </span>
                      </div>
                    </motion.div>
                  )}
                  {profile.gamingRole && (
                    <motion.div
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.44 }}
                      whileHover={{ x: 2 }}
                      className="flex items-start gap-1.5 sm:gap-2"
                    >
                      <Shield className="w-3 h-3 sm:w-4 sm:h-4 mt-0.5 text-amber-600 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold text-slate-800">Role</span>
                        <span className="text-slate-400 mx-0.5 sm:mx-1">:</span>
                        <span className="text-slate-700 font-medium break-words">
                          {profile.gamingRole}
                        </span>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.section>
            )}

            {/* Card B: Games & Passion — Diagonal Rise + Gentle Flame/Spark Motion */}
            {hasPassionCard && (
              <motion.section
                initial={{ opacity: 0, x: 14, y: 16 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ type: 'spring', stiffness: 220, damping: 22, delay: 0.32 }}
                whileHover={{ y: -3 }}
                className="gamer-card p-2.5 sm:p-5 min-w-0 transition-shadow hover:shadow-md"
              >
                <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-3">
                  <motion.div
                    animate={{ scale: [1, 1.12, 1] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-5 h-5 sm:w-7 sm:h-7 rounded-md sm:rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0"
                  >
                    <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </motion.div>
                  <h2 className="font-display text-[12.5px] sm:text-base font-bold text-slate-900 truncate">
                    Games & Passion
                  </h2>
                </div>

                <div className="space-y-1.5 sm:space-y-2 text-[10px] sm:text-[13px] leading-tight sm:leading-snug">
                  {profile.favouriteGames && (
                    <motion.div
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.38 }}
                      whileHover={{ x: 2 }}
                      className="flex items-start gap-1.5 sm:gap-2"
                    >
                      <Flame className="w-3 h-3 sm:w-4 sm:h-4 mt-0.5 text-orange-500 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold text-slate-800">Favourites</span>
                        <span className="text-slate-400 mx-0.5 sm:mx-1">:</span>
                        <span className="text-slate-700 font-medium break-words">
                          {profile.favouriteGames}
                        </span>
                      </div>
                    </motion.div>
                  )}
                  {profile.gamingPassion && (
                    <motion.div
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.43 }}
                      whileHover={{ x: 2 }}
                      className="flex items-start gap-1.5 sm:gap-2"
                    >
                      <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 mt-0.5 text-green-600 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold text-slate-800">Passion</span>
                        <span className="text-slate-400 mx-0.5 sm:mx-1">:</span>
                        <span className="text-slate-700 font-medium break-words">
                          {profile.gamingPassion}
                        </span>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.section>
            )}
          </div>
        )}

        {/* 5. CAREER HIGHLIGHTS & INTERESTS — Smooth Expand + Interactive Inner Tiles */}
        {hasCareerCard && (
          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.36 }}
            className="gamer-card p-2.5 sm:p-5 space-y-2"
          >
            <div className="flex items-center gap-1.5 sm:gap-2">
              <motion.div
                whileHover={{ rotate: [-6, 6, 0], scale: 1.1 }}
                transition={{ duration: 0.3 }}
                className="w-5 h-5 sm:w-7 sm:h-7 rounded-md sm:rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0"
              >
                <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </motion.div>
              <h2 className="font-display text-[13px] sm:text-base font-bold text-slate-900">
                Career Highlights & Interests
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 text-[10.5px] sm:text-[13.5px] text-slate-700 leading-snug">
              {profile.achievementsSummary && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.32, ease: EASE_OUT, delay: 0.42 }}
                  whileHover={{ y: -2, scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  className="gamer-tile p-2.5 sm:p-3 transition-shadow hover:shadow-sm"
                >
                  <p className="text-[10px] sm:text-xs font-bold text-slate-900 mb-0.5">
                    Notable Milestones
                  </p>
                  <p>{profile.achievementsSummary}</p>
                </motion.div>
              )}
              {profile.personalInterests && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.32, ease: EASE_OUT, delay: 0.47 }}
                  whileHover={{ y: -2, scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  className="gamer-tile p-2.5 sm:p-3 transition-shadow hover:shadow-sm"
                >
                  <p className="text-[10px] sm:text-xs font-bold text-slate-900 mb-0.5">
                    Personal Interests
                  </p>
                  <p>{profile.personalInterests}</p>
                </motion.div>
              )}
            </div>
          </motion.section>
        )}

        {/* 6. PROFILE FOOTER — Soft Fade-In + Gentle Heartbeat */}
        <motion.footer
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT, delay: 0.44 }}
          className="gamer-tile px-3 py-3 sm:px-5 sm:py-3.5 text-center"
        >
          <div className="flex items-center justify-center gap-2.5 sm:gap-4">
            <span className="h-px flex-1 max-w-[70px] sm:max-w-[140px] bg-slate-200" />
            <p className="text-[11px] sm:text-sm font-medium text-slate-700 whitespace-nowrap flex items-center gap-1.5">
              <motion.span
                aria-hidden="true"
                animate={{ scale: [1, 1.24, 1, 1.15, 1] }}
                transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
                className="inline-block"
              >
                ❤️
              </motion.span>
              <span>Thanks for visiting my profile!</span>
            </p>
            <span className="h-px flex-1 max-w-[70px] sm:max-w-[140px] bg-slate-200" />
          </div>
        </motion.footer>

        {/* Share Profile Modal with AnimatePresence */}
        <AnimatePresence>
          {shareModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
            >
              <motion.div
                initial={{ y: 40, opacity: 0, scale: 0.96 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: 30, opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold text-slate-900">Share Gamer Profile</h3>
                  <button
                    type="button"
                    onClick={() => setShareModalOpen(false)}
                    className="min-h-[40px] min-w-[40px] rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">Public Gamer Bio Link</p>
                    <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-sm font-mono text-slate-800 truncate flex-1">
                        {publicUrlDisplay}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyLink(liveShareUrl)}
                        className="min-h-[38px] px-3.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer"
                      >
                        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? 'Copied' : 'Copy Link'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#EFFDF5] border border-green-100 text-xs text-green-900">
                    Anyone can view <span className="font-semibold">@{profile.username}</span> without signing in.
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
