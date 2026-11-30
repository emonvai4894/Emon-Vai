import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Copy,
  Eye,
  EyeOff,
  Loader2,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  fetchMyVerificationRequest,
  submitVerificationRequest,
} from '../services/gamerService';
import { BLUEPRINT_LIMITS, FullGamerBundle, VerificationRequest } from '../types/gamer';
import { VerifiedCheckBadge } from './BrandIcons';

interface SettingsViewProps {
  user: User;
  isAdmin: boolean;
  myBundle: FullGamerBundle | null;
  onUpdated: (bundle: FullGamerBundle) => void;
  onEditProfile: () => void;
  onOpenAdmin: () => void;
  onBack: () => void;
}

export function SettingsView({
  user,
  isAdmin,
  myBundle,
  onUpdated,
  onEditProfile,
  onOpenAdmin,
  onBack,
}: SettingsViewProps) {
  const profile = myBundle?.profile || null;
  const [copied, setCopied] = useState(false);
  const [savingVisibility, setSavingVisibility] = useState(false);
  const [request, setRequest] = useState<VerificationRequest | null>(null);
  const [loadingReq, setLoadingReq] = useState(false);
  const [reason, setReason] = useState('');
  const [proofLink, setProofLink] = useState('');
  const [submittingReq, setSubmittingReq] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!profile) return;
    let active = true;
    setLoadingReq(true);
    fetchMyVerificationRequest(user.uid)
      .then((req) => {
        if (active) setRequest(req);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingReq(false);
      });
    return () => {
      active = false;
    };
  }, [user.uid, profile]);

  const handleToggleSetting = async (field: 'isPublic' | 'showCreatedDate', value: boolean) => {
    if (!myBundle || !profile) return;
    setSavingVisibility(true);
    setError('');
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'gamer_profiles', profile.id), {
        [field]: value,
        updatedAt: serverTimestamp(),
      });
      if (field === 'isPublic') {
        for (const s of myBundle.socialLinks) {
          batch.update(doc(db, 'social_links', s.id), {
            isPublic: value,
            updatedAt: serverTimestamp(),
          });
        }
        for (const a of myBundle.achievements) {
          batch.update(doc(db, 'achievements', a.id), {
            isPublic: value,
            updatedAt: serverTimestamp(),
          });
        }
      }
      await batch.commit();
      onUpdated({
        ...myBundle,
        profile: { ...profile, [field]: value },
        socialLinks:
          field === 'isPublic'
            ? myBundle.socialLinks.map((s) => ({ ...s, isPublic: value }))
            : myBundle.socialLinks,
        achievements:
          field === 'isPublic'
            ? myBundle.achievements.map((a) => ({ ...a, isPublic: value }))
            : myBundle.achievements,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `gamer_profiles/${profile.id}`);
    } finally {
      setSavingVisibility(false);
    }
  };

  const handleSubmitVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setError('');
    setNotice('');
    setSubmittingReq(true);
    try {
      const saved = await submitVerificationRequest(user.uid, profile, reason, proofLink);
      setRequest(saved);
      setNotice('Verification request submitted for admin review.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit verification request.');
    } finally {
      setSubmittingReq(false);
    }
  };

  const liveUrl = profile ? `${window.location.origin}/@${profile.username}` : '';

  return (
    <main className="max-w-3xl mx-auto px-3.5 sm:px-5 py-5 pb-16 space-y-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Profile</span>
        </button>
      </div>

      {/* Admin Access Card (Admin Only) */}
      {isAdmin && (
        <section className="gamer-card p-5 bg-gradient-to-r from-green-50 to-white border-green-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-green-700" />
              <h2 className="font-display text-lg font-bold text-slate-900">Admin Dashboard</h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              Manage registered users, review verification requests, assign badges, and moderate profiles.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="min-h-[44px] px-5 rounded-2xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold whitespace-nowrap cursor-pointer shrink-0"
          >
            Open Admin Panel
          </button>
        </section>
      )}

      {/* Account Summary */}
      <section className="gamer-card p-5 space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900">Account Settings</h2>
        <div className="text-sm text-slate-700 space-y-1">
          <p>
            <span className="font-semibold text-slate-900">Email:</span> {user.email}
          </p>
          <p className="text-xs text-slate-500">
            Email verification: {user.emailVerified ? 'Verified' : 'Pending verification'}
          </p>
        </div>

        {!profile && (
          <div className="pt-2">
            <button
              type="button"
              onClick={onEditProfile}
              className="min-h-[44px] px-5 rounded-2xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold cursor-pointer"
            >
              Create Your Gamer Bio Profile
            </button>
          </div>
        )}
      </section>

      {profile && (
        <>
          {/* Public Link & Visibility */}
          <section className="gamer-card p-5 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Public Profile URL & Visibility
            </h2>

            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs sm:text-sm font-mono text-slate-800 truncate flex-1">
                https://gamerbio.com/@{profile.username}
              </span>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(liveUrl);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="min-h-[38px] px-3.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Link'}</span>
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                    {profile.isPublic ? (
                      <Eye className="w-4 h-4 text-green-600" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-slate-500" />
                    )}
                    <span>Public Profile Visibility</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    When Public, anyone can open your profile URL and find you in search.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingVisibility}
                  onClick={() => handleToggleSetting('isPublic', !profile.isPublic)}
                  className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                    profile.isPublic
                      ? 'bg-green-50 border-green-200 text-green-800'
                      : 'bg-slate-100 border-slate-200 text-slate-700'
                  }`}
                >
                  {profile.isPublic ? 'Public' : 'Private'}
                </button>
              </div>

              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Show Profile Creation Date
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Display your join date in the footer of your public profile.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingVisibility}
                  onClick={() => handleToggleSetting('showCreatedDate', !profile.showCreatedDate)}
                  className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                    profile.showCreatedDate
                      ? 'bg-green-50 border-green-200 text-green-800'
                      : 'bg-slate-100 border-slate-200 text-slate-700'
                  }`}
                >
                  {profile.showCreatedDate ? 'Shown' : 'Hidden'}
                </button>
              </div>
            </div>
          </section>

          {/* Verification Request */}
          <section className="gamer-card p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <BadgeCheck className="w-5 h-5 text-green-600" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Verified Gamer Badge
              </h2>
            </div>

            {profile.isVerified ? (
              <div className="p-4 rounded-2xl bg-[#EFFDF5] border border-green-200 flex items-center gap-3">
                <VerifiedCheckBadge className="w-7 h-7 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-green-900">Your profile is Verified</p>
                  <p className="text-xs text-green-800">
                    Your official verified badge is active on your public Gamer Bio profile.
                  </p>
                </div>
              </div>
            ) : loadingReq ? (
              <div className="py-4 flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-green-600" />
                <span>Checking verification status...</span>
              </div>
            ) : request?.status === 'pending' ? (
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 space-y-1">
                <p className="text-sm font-bold text-blue-900">Verification Request Pending</p>
                <p className="text-xs text-blue-800">
                  Your request is waiting for admin review. Verified badges are granted only after
                  manual approval.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitVerification} className="space-y-3">
                {request?.status === 'rejected' && (
                  <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700">
                    Previous request was declined
                    {request.adminNote ? `: ${request.adminNote}` : '.'} You may submit an updated
                    request below.
                  </div>
                )}

                {error && (
                  <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700">
                    {error}
                  </div>
                )}
                {notice && (
                  <div className="p-3 rounded-2xl bg-green-50 border border-green-200 text-xs text-green-800">
                    {notice}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Why should @{profile.username} be verified? *
                  </label>
                  <textarea
                    rows={3}
                    required
                    minLength={BLUEPRINT_LIMITS.verificationReasonMin}
                    maxLength={BLUEPRINT_LIMITS.verificationReasonMax}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Share your tournament history, creator channel, or esports credentials..."
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Official Proof Link (optional)
                  </label>
                  <input
                    type="url"
                    maxLength={BLUEPRINT_LIMITS.urlMax}
                    value={proofLink}
                    onChange={(e) => setProofLink(e.target.value)}
                    placeholder="https://youtube.com/@yourchannel"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReq}
                  className="min-h-[44px] px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {submittingReq ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>Request Verification</span>
                </button>
              </form>
            )}
          </section>
        </>
      )}
    </main>
  );
}
