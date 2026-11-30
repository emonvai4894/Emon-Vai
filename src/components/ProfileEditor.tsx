import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Eye,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { User, sendEmailVerification } from 'firebase/auth';
import {
  checkUsernameAvailability,
  ProfileFormInput,
  saveFullProfile,
  SocialLinkInput,
  AchievementInput,
} from '../services/gamerService';
import { compressImageFile, isValidSafeExternalUrl, normalizeUsername } from '../lib/validation';
import {
  BADGE_OPTIONS,
  BadgeType,
  BLUEPRINT_LIMITS,
  COUNTRIES,
  FullGamerBundle,
  SOCIAL_PLATFORMS,
  SocialPlatform,
} from '../types/gamer';
import { AchievementBadgeIllustration, SocialPlatformIcon } from './BrandIcons';
import { ProfileView } from './ProfileView';

interface ProfileEditorProps {
  user: User;
  existingBundle: FullGamerBundle | null;
  onSaved: (bundle: FullGamerBundle) => void;
  onCancel: () => void;
}

export function ProfileEditor({ user, existingBundle, onSaved, onCancel }: ProfileEditorProps) {
  const existing = existingBundle?.profile;
  const [previewMode, setPreviewMode] = useState(false);

  const [form, setForm] = useState<ProfileFormInput>({
    username: existing?.username || normalizeUsername(user.displayName || user.email?.split('@')[0] || ''),
    displayName: existing?.displayName || user.displayName || '',
    country: existing?.country || 'Bangladesh',
    countryCode: existing?.countryCode || 'BD',
    tagline: existing?.tagline || '',
    avatarUrl: existing?.avatarUrl || '',
    coverUrl: existing?.coverUrl || '',
    bio: existing?.bio || '',
    intro: existing?.intro || '',
    gamingPassion: existing?.gamingPassion || '',
    personalInterests: existing?.personalInterests || '',
    quote: existing?.quote || '',
    mainGame: existing?.mainGame || '',
    gamerId: existing?.gamerId || '',
    gamingUsername: existing?.gamingUsername || '',
    experience: existing?.experience || '',
    favouriteGames: existing?.favouriteGames || '',
    platform: existing?.platform || '',
    achievementsSummary: existing?.achievementsSummary || '',
    gamingRole: existing?.gamingRole || '',
    isPublic: existing?.isPublic ?? true,
    showCreatedDate: existing?.showCreatedDate ?? true,
  });

  const [socials, setSocials] = useState<Record<SocialPlatform, string>>(() => {
    const map = {} as Record<SocialPlatform, string>;
    for (const p of SOCIAL_PLATFORMS) {
      map[p.id] = existingBundle?.socialLinks.find((s) => s.platform === p.id)?.url || '';
    }
    return map;
  });

  const [achievements, setAchievements] = useState<AchievementInput[]>(() =>
    (existingBundle?.achievements || []).map((a) => ({
      id: a.id,
      title: a.title,
      badgeType: a.badgeType,
      description: a.description,
      awardedYear: a.awardedYear,
    }))
  );

  const [usernameStatus, setUsernameStatus] = useState<{
    checking: boolean;
    valid: boolean;
    available: boolean;
    reason?: string;
  }>({ checking: false, valid: true, available: true });

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [verificationSent, setVerificationSent] = useState(false);

  useEffect(() => {
    const slug = normalizeUsername(form.username);
    if (!slug) {
      setUsernameStatus({ checking: false, valid: false, available: false, reason: 'Username is required.' });
      return;
    }
    let active = true;
    setUsernameStatus((prev) => ({ ...prev, checking: true }));
    const timer = setTimeout(async () => {
      try {
        const res = await checkUsernameAvailability(slug, user.uid);
        if (active) {
          setUsernameStatus({
            checking: false,
            valid: res.valid,
            available: res.available,
            reason: res.reason,
          });
        }
      } catch {
        if (active) {
          setUsernameStatus({ checking: false, valid: true, available: true });
        }
      }
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [form.username, user.uid]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploadingAvatar(true);
    try {
      const compressed = await compressImageFile(file, {
        maxWidth: 420,
        maxHeight: 420,
        maxBytes: 180000,
      });
      setForm((prev) => ({ ...prev, avatarUrl: compressed }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process profile photo.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploadingCover(true);
    try {
      const compressed = await compressImageFile(file, {
        maxWidth: 1200,
        maxHeight: 500,
        maxBytes: 260000,
      });
      setForm((prev) => ({ ...prev, coverUrl: compressed }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process cover banner.');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleAddAchievement = () => {
    if (achievements.length >= 12) return;
    setAchievements((prev) => [
      ...prev,
      {
        title: 'Top Player',
        badgeType: 'top_player',
        description: '',
        awardedYear: String(new Date().getFullYear()),
      },
    ]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user.emailVerified) {
      setError('Please verify your email address first before publishing your profile.');
      return;
    }

    if (!usernameStatus.valid || !usernameStatus.available) {
      setError(usernameStatus.reason || 'Please choose an available username.');
      return;
    }

    const socialInputs: SocialLinkInput[] = [];
    for (const p of SOCIAL_PLATFORMS) {
      const raw = socials[p.id]?.trim();
      if (raw) {
        if (!isValidSafeExternalUrl(raw)) {
          setError(`${p.label} link must start with https:// or http://.`);
          return;
        }
        socialInputs.push({ platform: p.id, url: raw });
      }
    }

    setSaving(true);
    try {
      const saved = await saveFullProfile(user.uid, existingBundle, form, socialInputs, achievements);
      onSaved(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  const previewBundle: FullGamerBundle = {
    profile: {
      id: user.uid,
      ownerId: user.uid,
      ...form,
      username: normalizeUsername(form.username) || 'gamer',
      isVerified: existing?.isVerified ?? false,
      isSuspended: existing?.isSuspended ?? false,
      profileViews: existing?.profileViews ?? 0,
      createdAt: existing?.createdAt || new Date().toISOString(),
    },
    socialLinks: SOCIAL_PLATFORMS.filter((p) => isValidSafeExternalUrl(socials[p.id] || '')).map((p) => ({
      id: `preview_${p.id}`,
      ownerId: user.uid,
      profileId: user.uid,
      platform: p.id,
      url: socials[p.id].trim(),
      isPublic: true,
    })),
    achievements: achievements
      .filter((a) => a.title.trim())
      .map((a, idx) => ({
        id: a.id || `preview_ach_${idx}`,
        ownerId: user.uid,
        profileId: user.uid,
        title: a.title,
        badgeType: a.badgeType,
        description: a.description,
        awardedYear: a.awardedYear,
        isPublic: true,
      })),
  };

  if (previewMode) {
    return (
      <div className="pb-12">
        <div className="bg-green-50 border-b border-green-200 px-4 py-3">
          <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm font-semibold text-green-900">
              Preview Mode — Review how your public Gamer Bio looks before publishing.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewMode(false)}
                className="min-h-[40px] px-4 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                Back to Editor
              </button>
            </div>
          </div>
        </div>
        <ProfileView bundle={previewBundle} isOwnProfile={false} />
      </div>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-3.5 sm:px-5 py-5 pb-16 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Profile</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewMode(true)}
            className="min-h-[44px] px-4 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {!user.emailVerified && (
        <div className="gamer-card p-4 bg-amber-50 border-amber-200 space-y-2">
          <p className="text-sm font-bold text-amber-900">Verify Your Email to Publish</p>
          <p className="text-xs text-amber-800 leading-relaxed">
            Your email ({user.email}) is not verified yet. Please check your inbox and click the verification link, then refresh your status.
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={async () => {
                await sendEmailVerification(user);
                setVerificationSent(true);
              }}
              className="min-h-[38px] px-3.5 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 cursor-pointer"
            >
              {verificationSent ? 'Verification Email Sent' : 'Resend Verification Email'}
            </button>
            <button
              type="button"
              onClick={async () => {
                await user.reload();
                window.location.reload();
              }}
              className="min-h-[38px] px-3.5 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-semibold hover:bg-amber-100 cursor-pointer"
            >
              I Have Verified — Refresh
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        {/* Photos & Identity */}
        <section className="gamer-card p-5 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            1. Profile Photos & Identity
          </h2>

          {/* Cover Upload */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Gaming Cover Banner
            </label>
            <div className="relative h-36 sm:h-44 rounded-2xl overflow-hidden bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center">
              {form.coverUrl ? (
                <img
                  src={form.coverUrl}
                  alt="Cover preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs text-slate-500">No cover banner selected</span>
              )}
              <label className="absolute bottom-3 right-3 min-h-[40px] px-3.5 rounded-xl bg-white/95 border border-slate-200 shadow-sm text-xs font-semibold text-slate-800 inline-flex items-center gap-2 cursor-pointer hover:bg-green-50">
                {uploadingCover ? (
                  <Loader2 className="w-4 h-4 animate-spin text-green-600" />
                ) : (
                  <Upload className="w-4 h-4 text-green-600" />
                )}
                <span>Upload Cover</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleCoverUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Avatar Upload + Basic Fields */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center pt-1">
            <div className="relative w-24 h-24 rounded-full border-2 border-green-600 bg-green-50 overflow-hidden shrink-0 flex items-center justify-center">
              {form.avatarUrl ? (
                <img
                  src={form.avatarUrl}
                  alt="Avatar preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-display text-2xl font-bold text-green-700">
                  {(form.displayName || 'G').charAt(0).toUpperCase()}
                </span>
              )}
              <label
                aria-label="Upload profile photo"
                className="absolute inset-0 bg-black/35 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center text-white cursor-pointer"
              >
                {uploadingAvatar ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Camera className="w-5 h-5" />
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex-1 w-full space-y-2">
              <label className="inline-flex items-center gap-2 min-h-[40px] px-4 rounded-xl bg-green-50 text-green-800 text-xs font-semibold border border-green-200 cursor-pointer hover:bg-green-100">
                <Upload className="w-4 h-4" />
                <span>{uploadingAvatar ? 'Processing...' : 'Upload Profile Photo'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
              <p className="text-[11px] text-slate-500">
                Supports JPG, PNG, or WebP. Automatically optimized for fast mobile loading.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Gamer Display Name *
              </label>
              <input
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.displayNameMax}
                value={form.displayName}
                onChange={(e) => setForm((p) => ({ ...p, displayName: e.target.value }))}
                placeholder="e.g. IK Emon"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Unique Username *
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-green-700">
                  @
                </span>
                <input
                  type="text"
                  required
                  maxLength={BLUEPRINT_LIMITS.usernameMax}
                  value={form.username}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, username: normalizeUsername(e.target.value) }))
                  }
                  placeholder="ik-emon"
                  className="w-full min-h-[44px] pl-8 pr-9 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-600"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {usernameStatus.checking ? (
                    <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                  ) : usernameStatus.valid && usernameStatus.available ? (
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-500" />
                  )}
                </div>
              </div>
              <p
                className={`text-[11px] mt-1 ${
                  usernameStatus.valid && usernameStatus.available
                    ? 'text-green-700'
                    : 'text-red-600'
                }`}
              >
                {usernameStatus.checking
                  ? 'Checking availability...'
                  : usernameStatus.valid && usernameStatus.available
                  ? `Available: gamerbio.com/@${normalizeUsername(form.username)}`
                  : usernameStatus.reason}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Country</label>
              <select
                value={form.countryCode}
                onChange={(e) => {
                  const found = COUNTRIES.find((c) => c.code === e.target.value);
                  if (found) {
                    setForm((p) => ({ ...p, country: found.name, countryCode: found.code }));
                  }
                }}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-600"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Professional Gaming Tagline
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.taglineMax}
                value={form.tagline}
                onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
                placeholder="Professional Mobile Gamer | Carrom Pool Lover ❤️"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>
          </div>
        </section>

        {/* About Me */}
        <section className="gamer-card p-5 space-y-3.5">
          <h2 className="font-display text-lg font-bold text-slate-900">2. About Me</h2>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Personal Biography
            </label>
            <textarea
              rows={4}
              maxLength={BLUEPRINT_LIMITS.bioMax}
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              placeholder="Tell visitors about yourself, your gaming journey, and what you love playing..."
              className="w-full p-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Gaming Passion
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.gamingPassionMax}
                value={form.gamingPassion}
                onChange={(e) => setForm((p) => ({ ...p, gamingPassion: e.target.value }))}
                placeholder="e.g. Competitive mobile esports"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Personal Interests
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.personalInterestsMax}
                value={form.personalInterests}
                onChange={(e) => setForm((p) => ({ ...p, personalInterests: e.target.value }))}
                placeholder="e.g. Streaming, trick shots, setup tuning"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Favourite Quote
            </label>
            <input
              type="text"
              maxLength={BLUEPRINT_LIMITS.quoteMax}
              value={form.quote}
              onChange={(e) => setForm((p) => ({ ...p, quote: e.target.value }))}
              placeholder="Gaming is my life! 🎮"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
            />
          </div>
        </section>

        {/* Gaming Information */}
        <section className="gamer-card p-5 space-y-3.5">
          <h2 className="font-display text-lg font-bold text-slate-900">3. Gaming Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Main Game</label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.mainGameMax}
                value={form.mainGame}
                onChange={(e) => setForm((p) => ({ ...p, mainGame: e.target.value }))}
                placeholder="e.g. Carrom Pool"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Gamer ID / Player ID
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.gamerIdMax}
                value={form.gamerId}
                onChange={(e) => setForm((p) => ({ ...p, gamerId: e.target.value }))}
                placeholder="e.g. IK_3459"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Gaming Username (IGN)
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.gamingUsernameMax}
                value={form.gamingUsername}
                onChange={(e) => setForm((p) => ({ ...p, gamingUsername: e.target.value }))}
                placeholder="e.g. IK_Emon_BD"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Gaming Experience
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.experienceMax}
                value={form.experience}
                onChange={(e) => setForm((p) => ({ ...p, experience: e.target.value }))}
                placeholder="e.g. 5 Years"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Favourite Games
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.favouriteGamesMax}
                value={form.favouriteGames}
                onChange={(e) => setForm((p) => ({ ...p, favouriteGames: e.target.value }))}
                placeholder="e.g. Carrom Pool, Free Fire, PUBG Mobile"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Gaming Platform
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.platformMax}
                value={form.platform}
                onChange={(e) => setForm((p) => ({ ...p, platform: e.target.value }))}
                placeholder="e.g. Android Mobile / PC"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Gaming Role
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.gamingRoleMax}
                value={form.gamingRole}
                onChange={(e) => setForm((p) => ({ ...p, gamingRole: e.target.value }))}
                placeholder="e.g. Striker / IGL / Sniper"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Achievements Summary
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.achievementsSummaryMax}
                value={form.achievementsSummary}
                onChange={(e) => setForm((p) => ({ ...p, achievementsSummary: e.target.value }))}
                placeholder="e.g. Regional Finalist"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>
          </div>
        </section>

        {/* Social Media Links */}
        <section className="gamer-card p-5 space-y-3.5">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">4. Social Media Links</h2>
            <p className="text-xs text-slate-500">
              Only platforms with a valid URL will appear on your public profile.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SOCIAL_PLATFORMS.map((p) => (
              <div key={p.id} className="flex items-center gap-2.5">
                <SocialPlatformIcon platform={p.id} className="w-7 h-7 shrink-0" />
                <div className="flex-1 min-w-0">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                    {p.label}
                  </label>
                  <input
                    type="url"
                    maxLength={BLUEPRINT_LIMITS.urlMax}
                    value={socials[p.id]}
                    onChange={(e) =>
                      setSocials((prev) => ({ ...prev, [p.id]: e.target.value }))
                    }
                    placeholder={p.placeholder}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Achievements */}
        <section className="gamer-card p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">5. Achievements</h2>
              <p className="text-xs text-slate-500">
                Add and edit your personal gaming milestones and badges.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddAchievement}
              className="min-h-[40px] px-3.5 rounded-xl bg-green-50 border border-green-200 text-green-700 hover:bg-green-100 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Badge</span>
            </button>
          </div>

          {achievements.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">
              No badges added yet. Tap &ldquo;Add Badge&rdquo; to showcase your gaming achievements.
            </p>
          ) : (
            <div className="space-y-3">
              {achievements.map((ach, index) => (
                <div
                  key={ach.id || index}
                  className="gamer-tile p-3.5 space-y-3 bg-slate-50/50"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <AchievementBadgeIllustration badgeType={ach.badgeType} className="w-14 h-10" />
                      <select
                        value={ach.badgeType}
                        onChange={(e) => {
                          const badgeType = e.target.value as BadgeType;
                          setAchievements((prev) =>
                            prev.map((item, i) => (i === index ? { ...item, badgeType } : item))
                          );
                        }}
                        className="min-h-[38px] px-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800"
                      >
                        {BADGE_OPTIONS.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setAchievements((prev) => prev.filter((_, i) => i !== index))
                      }
                      aria-label="Remove achievement"
                      className="min-h-[38px] min-w-[38px] rounded-xl text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.achievementTitleMax}
                      value={ach.title}
                      onChange={(e) =>
                        setAchievements((prev) =>
                          prev.map((item, i) => (i === index ? { ...item, title: e.target.value } : item))
                        )
                      }
                      placeholder="Badge Title (e.g. Top Player)"
                      className="sm:col-span-2 min-h-[40px] px-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm"
                    />
                    <input
                      type="text"
                      maxLength={BLUEPRINT_LIMITS.awardedYearMax}
                      value={ach.awardedYear}
                      onChange={(e) =>
                        setAchievements((prev) =>
                          prev.map((item, i) =>
                            i === index ? { ...item, awardedYear: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Year (2026)"
                      className="min-h-[40px] px-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-mono"
                    />
                  </div>

                  <input
                    type="text"
                    maxLength={BLUEPRINT_LIMITS.achievementDescMax}
                    value={ach.description}
                    onChange={(e) =>
                      setAchievements((prev) =>
                        prev.map((item, i) =>
                          i === index ? { ...item, description: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Short description (optional)"
                    className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm"
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Submit Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => setPreviewMode(true)}
            className="w-full sm:w-auto min-h-[48px] px-5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            <span>Preview Profile</span>
          </button>

          <button
            type="submit"
            disabled={saving || !user.emailVerified}
            className="w-full sm:w-auto min-h-[48px] px-7 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-green-600/20 cursor-pointer disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Publishing...' : 'Publish Profile'}</span>
          </button>
        </div>
      </form>
    </main>
  );
}
