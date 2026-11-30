import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ADMIN_EMAIL, auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  clampString,
  extractUsernameFromSearchOrUrl,
  isValidSafeExternalUrl,
  isValidSafeMediaSrc,
  isValidUsername,
  normalizeUsername,
} from '../lib/validation';
import { SHOWCASE_PROFILE_BUNDLE } from '../data/showcaseProfile';
import {
  AchievementItem,
  BadgeType,
  BLUEPRINT_LIMITS,
  FullGamerBundle,
  GamerProfile,
  SocialLinkItem,
  SocialPlatform,
  UserAccount,
  VerificationRequest,
} from '../types/gamer';

export function isUserAdmin(user: User | null, adminDocExists: boolean): boolean {
  if (!user || !user.emailVerified) return false;
  return user.email === ADMIN_EMAIL || adminDocExists;
}

export async function checkAdminDoc(uid: string): Promise<boolean> {
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch (error) {
    // Non-admin users might be allowed to get their own admins/{uid} doc (returns false if missing)
    console.warn('Admin check note:', error);
    return false;
  }
}

export async function ensureUserRecord(user: User): Promise<UserAccount | null> {
  if (!user.emailVerified) return null;
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserAccount;
    }
    const newAccount: UserAccount = {
      uid: user.uid,
      email: clampString(user.email || 'unknown@example.com', 254),
      displayName: clampString(user.displayName || 'Gamer', BLUEPRINT_LIMITS.displayNameMax),
      isSuspended: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, newAccount);
    return newAccount;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function checkUsernameAvailability(
  rawUsername: string,
  currentUid?: string | null
): Promise<{ valid: boolean; available: boolean; normalized: string; reason?: string }> {
  const normalized = normalizeUsername(rawUsername);
  if (!isValidUsername(normalized)) {
    return {
      valid: false,
      available: false,
      normalized,
      reason: 'Use 2–32 lowercase letters, numbers, hyphens, or underscores.',
    };
  }
  const path = `usernames/${normalized}`;
  try {
    const snap = await getDoc(doc(db, 'usernames', normalized));
    if (!snap.exists()) {
      return { valid: true, available: true, normalized };
    }
    const data = snap.data();
    const isMine = Boolean(currentUid && data.ownerId === currentUid);
    return {
      valid: true,
      available: isMine,
      normalized,
      reason: isMine ? undefined : 'That username is already taken.',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchBundleByProfileId(profileId: string): Promise<FullGamerBundle | null> {
  const profilePath = `gamer_profiles/${profileId}`;
  try {
    const profileSnap = await getDoc(doc(db, 'gamer_profiles', profileId));
    if (!profileSnap.exists()) return null;
    const profile = { id: profileSnap.id, ...profileSnap.data() } as GamerProfile;

    const currentUid = auth.currentUser?.uid;
    const isOwnerOrAdmin = Boolean(
      currentUid && (currentUid === profile.ownerId || auth.currentUser?.email === ADMIN_EMAIL)
    );

    const linksQuery = isOwnerOrAdmin
      ? query(collection(db, 'social_links'), where('profileId', '==', profileId))
      : query(
          collection(db, 'social_links'),
          where('profileId', '==', profileId),
          where('isPublic', '==', true)
        );

    const achQuery = isOwnerOrAdmin
      ? query(collection(db, 'achievements'), where('profileId', '==', profileId))
      : query(
          collection(db, 'achievements'),
          where('profileId', '==', profileId),
          where('isPublic', '==', true)
        );

    const [linksSnap, achSnap] = await Promise.all([getDocs(linksQuery), getDocs(achQuery)]);

    const socialLinks = linksSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as SocialLinkItem);
    const achievements = achSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as AchievementItem);

    return { profile, socialLinks, achievements };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }
}

export async function fetchBundleByUsername(rawUsername: string): Promise<FullGamerBundle | null> {
  const normalized = normalizeUsername(rawUsername);
  if (!isValidUsername(normalized)) return null;
  const usernamePath = `usernames/${normalized}`;
  try {
    const slugSnap = await getDoc(doc(db, 'usernames', normalized));
    if (!slugSnap.exists()) {
      if (normalized === SHOWCASE_PROFILE_BUNDLE.profile.username) {
        return SHOWCASE_PROFILE_BUNDLE;
      }
      return null;
    }
    const { profileId } = slugSnap.data() as { profileId: string };
    return await fetchBundleByProfileId(profileId);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, usernamePath);
  }
}

export async function fetchInitialPublicProfile(): Promise<FullGamerBundle> {
  const path = 'gamer_profiles';
  try {
    const ikSnap = await getDoc(doc(db, 'usernames', 'ik-emon'));
    if (ikSnap.exists()) {
      const { profileId } = ikSnap.data() as { profileId: string };
      const bundle = await fetchBundleByProfileId(profileId);
      if (bundle) return bundle;
    }

    const q = query(
      collection(db, 'gamer_profiles'),
      where('isPublic', '==', true),
      where('isSuspended', '==', false),
      limit(1)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      const bundle = await fetchBundleByProfileId(snap.docs[0].id);
      if (bundle) return bundle;
    }
  } catch (error) {
    console.warn('Falling back to default showcase profile:', error);
  }
  return SHOWCASE_PROFILE_BUNDLE;
}

export async function incrementProfileView(profile: GamerProfile): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  if (profile.id === 'showcase-ik-emon' || !profile.isPublic || profile.isSuspended) return;
  try {
    await updateDoc(doc(db, 'gamer_profiles', profile.id), {
      profileViews: increment(1),
    });
  } catch {
    // Non-critical view tracking should never disrupt viewing a profile
  }
}

export interface ProfileFormInput {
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
  isPublic: boolean;
  showCreatedDate: boolean;
}

export interface SocialLinkInput {
  platform: SocialPlatform;
  url: string;
}

export interface AchievementInput {
  id?: string;
  title: string;
  badgeType: BadgeType;
  description: string;
  awardedYear: string;
}

export async function saveFullProfile(
  uid: string,
  existingBundle: FullGamerBundle | null,
  input: ProfileFormInput,
  socialInputs: SocialLinkInput[],
  achievementInputs: AchievementInput[]
): Promise<FullGamerBundle> {
  const cleanUsername = normalizeUsername(input.username);
  if (!isValidUsername(cleanUsername)) {
    throw new Error('Username must be 2–32 characters (lowercase letters, numbers, hyphens, underscores).');
  }
  const cleanDisplayName = clampString(input.displayName, BLUEPRINT_LIMITS.displayNameMax);
  if (!cleanDisplayName) {
    throw new Error('Gamer Display Name is required.');
  }

  // Check username uniqueness
  const slugRef = doc(db, 'usernames', cleanUsername);
  const slugSnap = await getDoc(slugRef);
  if (slugSnap.exists() && slugSnap.data().ownerId !== uid) {
    throw new Error(`Username @${cleanUsername} is already claimed by another gamer.`);
  }

  const avatarUrl = isValidSafeMediaSrc(input.avatarUrl) ? input.avatarUrl : '';
  const coverUrl = isValidSafeMediaSrc(input.coverUrl) ? input.coverUrl : '';

  if (avatarUrl.length > BLUEPRINT_LIMITS.avatarMax) {
    throw new Error('Profile photo is too large. Please upload a smaller photo.');
  }
  if (coverUrl.length > BLUEPRINT_LIMITS.coverMax) {
    throw new Error('Cover banner is too large. Please upload a smaller banner.');
  }

  const batch = writeBatch(db);
  const existingProfile = existingBundle?.profile;
  const profileRef = doc(db, 'gamer_profiles', uid);

  // Username index sync
  if (!existingProfile || existingProfile.username !== cleanUsername) {
    if (existingProfile?.username) {
      batch.delete(doc(db, 'usernames', existingProfile.username));
    }
    batch.set(slugRef, {
      username: cleanUsername,
      ownerId: uid,
      profileId: uid,
      createdAt: serverTimestamp(),
    });
  }

  const sanitizedFields = {
    username: cleanUsername,
    displayName: cleanDisplayName,
    country: clampString(input.country, BLUEPRINT_LIMITS.countryMax),
    countryCode: clampString(input.countryCode, BLUEPRINT_LIMITS.countryCodeMax),
    tagline: clampString(input.tagline, BLUEPRINT_LIMITS.taglineMax),
    avatarUrl,
    coverUrl,
    bio: clampString(input.bio, BLUEPRINT_LIMITS.bioMax),
    intro: clampString(input.intro, BLUEPRINT_LIMITS.introMax),
    gamingPassion: clampString(input.gamingPassion, BLUEPRINT_LIMITS.gamingPassionMax),
    personalInterests: clampString(input.personalInterests, BLUEPRINT_LIMITS.personalInterestsMax),
    quote: clampString(input.quote, BLUEPRINT_LIMITS.quoteMax),
    mainGame: clampString(input.mainGame, BLUEPRINT_LIMITS.mainGameMax),
    gamerId: clampString(input.gamerId, BLUEPRINT_LIMITS.gamerIdMax),
    gamingUsername: clampString(input.gamingUsername, BLUEPRINT_LIMITS.gamingUsernameMax),
    experience: clampString(input.experience, BLUEPRINT_LIMITS.experienceMax),
    favouriteGames: clampString(input.favouriteGames, BLUEPRINT_LIMITS.favouriteGamesMax),
    platform: clampString(input.platform, BLUEPRINT_LIMITS.platformMax),
    achievementsSummary: clampString(input.achievementsSummary, BLUEPRINT_LIMITS.achievementsSummaryMax),
    gamingRole: clampString(input.gamingRole, BLUEPRINT_LIMITS.gamingRoleMax),
    isPublic: Boolean(input.isPublic),
    showCreatedDate: Boolean(input.showCreatedDate),
  };

  if (!existingProfile) {
    batch.set(profileRef, {
      ownerId: uid,
      ...sanitizedFields,
      isVerified: false,
      isSuspended: false,
      profileViews: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(profileRef, {
      ...sanitizedFields,
      updatedAt: serverTimestamp(),
    });
  }

  // Sync social links
  const validSocials = socialInputs.filter((s) => isValidSafeExternalUrl(s.url));
  const existingSocialMap = new Map<SocialPlatform, SocialLinkItem>();
  for (const item of existingBundle?.socialLinks || []) {
    existingSocialMap.set(item.platform, item);
  }
  const desiredSocialSet = new Set(validSocials.map((s) => s.platform));

  for (const existingLink of existingBundle?.socialLinks || []) {
    if (!desiredSocialSet.has(existingLink.platform)) {
      batch.delete(doc(db, 'social_links', existingLink.id));
    }
  }

  for (const s of validSocials) {
    const linkId = `${uid}_${s.platform}`;
    const cleanUrl = clampString(s.url, BLUEPRINT_LIMITS.urlMax);
    const existingLink = existingSocialMap.get(s.platform);
    if (existingLink) {
      batch.update(doc(db, 'social_links', existingLink.id), {
        url: cleanUrl,
        isPublic: Boolean(input.isPublic),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(doc(db, 'social_links', linkId), {
        ownerId: uid,
        profileId: uid,
        platform: s.platform,
        url: cleanUrl,
        isPublic: Boolean(input.isPublic),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }

  // Sync achievements
  const validAchievements = achievementInputs
    .map((a) => ({
      ...a,
      title: clampString(a.title, BLUEPRINT_LIMITS.achievementTitleMax),
      description: clampString(a.description, BLUEPRINT_LIMITS.achievementDescMax),
      awardedYear: clampString(a.awardedYear, BLUEPRINT_LIMITS.awardedYearMax),
    }))
    .filter((a) => a.title.length > 0);

  const desiredAchIds = new Set(validAchievements.map((a) => a.id).filter(Boolean));
  for (const existingAch of existingBundle?.achievements || []) {
    if (!desiredAchIds.has(existingAch.id)) {
      batch.delete(doc(db, 'achievements', existingAch.id));
    }
  }

  for (const ach of validAchievements) {
    if (ach.id && (existingBundle?.achievements || []).some((e) => e.id === ach.id)) {
      batch.update(doc(db, 'achievements', ach.id), {
        title: ach.title,
        badgeType: ach.badgeType,
        description: ach.description,
        awardedYear: ach.awardedYear,
        isPublic: Boolean(input.isPublic),
        updatedAt: serverTimestamp(),
      });
    } else {
      const achId = `${uid}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      batch.set(doc(db, 'achievements', achId), {
        ownerId: uid,
        profileId: uid,
        title: ach.title,
        badgeType: ach.badgeType,
        description: ach.description,
        awardedYear: ach.awardedYear,
        isPublic: Boolean(input.isPublic),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `gamer_profiles/${uid}`);
  }

  const saved = await fetchBundleByProfileId(uid);
  if (!saved) {
    throw new Error('Profile saved, but could not reload profile.');
  }
  return saved;
}

export async function searchPublicProfiles(rawQuery: string): Promise<GamerProfile[]> {
  const path = 'gamer_profiles';
  try {
    const q = query(
      collection(db, 'gamer_profiles'),
      where('isPublic', '==', true),
      where('isSuspended', '==', false),
      limit(60)
    );
    const snap = await getDocs(q);
    const profiles = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as GamerProfile);

    // Include reference showcase profile if not stored in Firestore yet
    const hasIkEmon = profiles.some((p) => p.username === 'ik-emon');
    const allPublic = hasIkEmon ? profiles : [SHOWCASE_PROFILE_BUNDLE.profile, ...profiles];

    const term = rawQuery.trim().toLowerCase();
    if (!term) return allPublic;

    const extractedSlug = extractUsernameFromSearchOrUrl(rawQuery);
    return allPublic.filter((p) => {
      const nameMatch = p.displayName.toLowerCase().includes(term);
      const userMatch =
        p.username.toLowerCase().includes(term.replace(/^@/, '')) ||
        (extractedSlug && p.username.toLowerCase().includes(extractedSlug));
      return nameMatch || userMatch;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchMyVerificationRequest(uid: string): Promise<VerificationRequest | null> {
  const path = `verification_requests/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'verification_requests', uid));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() } as VerificationRequest;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function submitVerificationRequest(
  uid: string,
  profile: GamerProfile,
  reason: string,
  proofLink: string
): Promise<VerificationRequest> {
  const cleanReason = clampString(reason, BLUEPRINT_LIMITS.verificationReasonMax);
  if (cleanReason.length < BLUEPRINT_LIMITS.verificationReasonMin) {
    throw new Error('Please explain why your profile should be verified (at least 5 characters).');
  }
  const cleanProof = proofLink.trim();
  if (cleanProof && !isValidSafeExternalUrl(cleanProof)) {
    throw new Error('Proof link must start with https:// or http://.');
  }

  const ref = doc(db, 'verification_requests', uid);
  const existing = await getDoc(ref);
  try {
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        profileId: uid,
        username: profile.username,
        displayName: profile.displayName,
        reason: cleanReason,
        proofLink: clampString(cleanProof, BLUEPRINT_LIMITS.urlMax),
        status: 'pending',
        adminNote: '',
        reviewedBy: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        username: profile.username,
        displayName: profile.displayName,
        reason: cleanReason,
        proofLink: clampString(cleanProof, BLUEPRINT_LIMITS.urlMax),
        status: 'pending',
        adminNote: '',
        reviewedBy: '',
        updatedAt: serverTimestamp(),
      });
    }
    const updated = await getDoc(ref);
    return { id: updated.id, ...updated.data() } as VerificationRequest;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `verification_requests/${uid}`);
  }
}

// --- Admin Operations ---

export async function adminFetchAllData(): Promise<{
  users: UserAccount[];
  profiles: GamerProfile[];
  requests: VerificationRequest[];
}> {
  try {
    const [usersSnap, profilesSnap, reqSnap] = await Promise.all([
      getDocs(collection(db, 'users')),
      getDocs(collection(db, 'gamer_profiles')),
      getDocs(collection(db, 'verification_requests')),
    ]);
    return {
      users: usersSnap.docs.map((d) => d.data() as UserAccount),
      profiles: profilesSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as GamerProfile),
      requests: reqSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as VerificationRequest),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_dashboard');
  }
}

export async function adminToggleVerification(profileId: string, isVerified: boolean): Promise<void> {
  const path = `gamer_profiles/${profileId}`;
  try {
    await updateDoc(doc(db, 'gamer_profiles', profileId), {
      isVerified,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminReviewVerificationRequest(
  request: VerificationRequest,
  decision: 'approved' | 'rejected',
  adminNote: string,
  reviewerUid: string
): Promise<void> {
  const batch = writeBatch(db);
  batch.update(doc(db, 'verification_requests', request.id), {
    status: decision,
    adminNote: clampString(adminNote, 300),
    reviewedBy: reviewerUid,
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'gamer_profiles', request.profileId), {
    isVerified: decision === 'approved',
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `verification_requests/${request.id}`);
  }
}

export async function adminToggleSuspend(profileId: string, ownerId: string, isSuspended: boolean): Promise<void> {
  const batch = writeBatch(db);
  batch.update(doc(db, 'gamer_profiles', profileId), {
    isSuspended,
    updatedAt: serverTimestamp(),
  });
  const userSnap = await getDoc(doc(db, 'users', ownerId));
  if (userSnap.exists()) {
    batch.update(doc(db, 'users', ownerId), {
      isSuspended,
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `gamer_profiles/${profileId}`);
  }
}

export async function adminDeleteProfile(profile: GamerProfile): Promise<void> {
  try {
    const [linksSnap, achSnap] = await Promise.all([
      getDocs(query(collection(db, 'social_links'), where('profileId', '==', profile.id))),
      getDocs(query(collection(db, 'achievements'), where('profileId', '==', profile.id))),
    ]);
    const batch = writeBatch(db);
    linksSnap.docs.forEach((d) => batch.delete(d.ref));
    achSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'usernames', profile.username));
    batch.delete(doc(db, 'gamer_profiles', profile.id));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gamer_profiles/${profile.id}`);
  }
}

export async function adminAddAchievement(
  profile: GamerProfile,
  title: string,
  badgeType: BadgeType,
  description: string,
  awardedYear: string
): Promise<void> {
  const achId = `${profile.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  try {
    await setDoc(doc(db, 'achievements', achId), {
      ownerId: profile.ownerId,
      profileId: profile.id,
      title: clampString(title, BLUEPRINT_LIMITS.achievementTitleMax),
      badgeType,
      description: clampString(description, BLUEPRINT_LIMITS.achievementDescMax),
      awardedYear: clampString(awardedYear, BLUEPRINT_LIMITS.awardedYearMax),
      isPublic: profile.isPublic,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `achievements/${achId}`);
  }
}

export async function adminDeleteAchievement(achievementId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'achievements', achievementId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `achievements/${achievementId}`);
  }
}

export async function adminSeedShowcaseProfile(): Promise<void> {
  const { profile, socialLinks, achievements } = SHOWCASE_PROFILE_BUNDLE;
  const profileId = profile.id;
  try {
    const existingSlug = await getDoc(doc(db, 'usernames', profile.username));
    const batch = writeBatch(db);
    if (!existingSlug.exists()) {
      batch.set(doc(db, 'usernames', profile.username), {
        username: profile.username,
        ownerId: profile.ownerId,
        profileId,
        createdAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'gamer_profiles', profileId), {
      ownerId: profile.ownerId,
      username: profile.username,
      displayName: profile.displayName,
      country: profile.country,
      countryCode: profile.countryCode,
      tagline: profile.tagline,
      avatarUrl: profile.avatarUrl,
      coverUrl: profile.coverUrl,
      bio: profile.bio,
      intro: profile.intro,
      gamingPassion: profile.gamingPassion,
      personalInterests: profile.personalInterests,
      quote: profile.quote,
      mainGame: profile.mainGame,
      gamerId: profile.gamerId,
      gamingUsername: profile.gamingUsername,
      experience: profile.experience,
      favouriteGames: profile.favouriteGames,
      platform: profile.platform,
      achievementsSummary: profile.achievementsSummary,
      gamingRole: profile.gamingRole,
      isVerified: true,
      isPublic: true,
      isSuspended: false,
      profileViews: profile.profileViews,
      showCreatedDate: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    for (const s of socialLinks) {
      batch.set(doc(db, 'social_links', s.id), {
        ownerId: profile.ownerId,
        profileId,
        platform: s.platform,
        url: s.url,
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const a of achievements) {
      batch.set(doc(db, 'achievements', a.id), {
        ownerId: profile.ownerId,
        profileId,
        title: a.title,
        badgeType: a.badgeType,
        description: a.description,
        awardedYear: a.awardedYear,
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `gamer_profiles/${profileId}`);
  }
}
