import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  Ban,
  Check,
  Database,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  adminAddAchievement,
  adminDeleteAchievement,
  adminDeleteProfile,
  adminFetchAllData,
  adminReviewVerificationRequest,
  adminSeedShowcaseProfile,
  adminToggleSuspend,
  adminToggleVerification,
  fetchBundleByProfileId,
} from '../services/gamerService';
import { isValidSafeExternalUrl, isValidSafeMediaSrc } from '../lib/validation';
import {
  AchievementItem,
  BADGE_OPTIONS,
  BadgeType,
  GamerProfile,
  UserAccount,
  VerificationRequest,
} from '../types/gamer';
import { AchievementBadgeIllustration, VerifiedCheckBadge } from './BrandIcons';

interface AdminDashboardProps {
  user: User;
  onBack: () => void;
  onViewProfile: (username: string) => void;
}

type AdminTab = 'requests' | 'profiles' | 'users';

export function AdminDashboard({ user, onBack, onViewProfile }: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('requests');
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [profiles, setProfiles] = useState<GamerProfile[]>([]);
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  const [actionBusy, setActionBusy] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [noteByReq, setNoteByReq] = useState<Record<string, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Achievement manager modal for a specific profile
  const [achTargetProfile, setAchTargetProfile] = useState<GamerProfile | null>(null);
  const [achList, setAchList] = useState<AchievementItem[]>([]);
  const [newAchTitle, setNewAchTitle] = useState('Top Player');
  const [newAchType, setNewAchType] = useState<BadgeType>('top_player');
  const [newAchDesc, setNewAchDesc] = useState('');
  const [newAchYear, setNewAchYear] = useState(String(new Date().getFullYear()));

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminFetchAllData();
      setUsers(data.users);
      setProfiles(data.profiles);
      setRequests(data.requests);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAchievementsManager = async (p: GamerProfile) => {
    setAchTargetProfile(p);
    setAchList([]);
    try {
      const bundle = await fetchBundleByProfileId(p.id);
      if (bundle) setAchList(bundle.achievements);
    } catch {
      setAchList([]);
    }
  };

  const handleSeedShowcase = async () => {
    setActionBusy('seed');
    setError('');
    setNotice('');
    try {
      await adminSeedShowcaseProfile();
      setNotice('Showcase profile @ik-emon is now saved in Firestore.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not seed showcase profile.');
    } finally {
      setActionBusy(null);
    }
  };

  const totalViews = profiles.reduce((acc, p) => acc + (p.profileViews || 0), 0);
  const verifiedCount = profiles.filter((p) => p.isVerified).length;
  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  return (
    <main className="max-w-5xl mx-auto px-3.5 sm:px-5 py-5 pb-16 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <div>
            <h1 className="font-display text-xl font-extrabold text-slate-900">
              Admin Dashboard
            </h1>
            <p className="text-xs text-slate-500">Protected moderation & verification console</p>
          </div>
        </div>

        <button
          type="button"
          disabled={actionBusy === 'seed'}
          onClick={handleSeedShowcase}
          className="min-h-[42px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
        >
          {actionBusy === 'seed' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Database className="w-4 h-4 text-green-400" />
          )}
          <span>Sync @ik-emon Showcase</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div className="p-3.5 rounded-2xl bg-green-50 border border-green-200 text-xs sm:text-sm text-green-800">
          {notice}
        </div>
      )}

      {/* Website Statistics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="gamer-card p-4">
          <p className="text-xs font-semibold text-slate-500">Total Profiles</p>
          <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
            {profiles.length}
          </p>
        </div>
        <div className="gamer-card p-4">
          <p className="text-xs font-semibold text-slate-500">Verified Gamers</p>
          <p className="font-display text-2xl font-extrabold text-green-600 tabular-nums mt-1">
            {verifiedCount}
          </p>
        </div>
        <div className="gamer-card p-4">
          <p className="text-xs font-semibold text-slate-500">Pending Requests</p>
          <p className="font-display text-2xl font-extrabold text-blue-600 tabular-nums mt-1">
            {pendingCount}
          </p>
        </div>
        <div className="gamer-card p-4">
          <p className="text-xs font-semibold text-slate-500">Total Profile Views</p>
          <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
            {totalViews.toLocaleString()}
          </p>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-2xl w-fit max-w-full overflow-x-auto">
        <button
          type="button"
          onClick={() => setTab('requests')}
          className={`min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            tab === 'requests' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          Verification Requests ({requests.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('profiles')}
          className={`min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            tab === 'profiles' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          Gamer Profiles ({profiles.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('users')}
          className={`min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            tab === 'users' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          Registered Users ({users.length})
        </button>
      </div>

      {loading ? (
        <div className="gamer-card p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin text-green-600" />
          <span>Loading admin records...</span>
        </div>
      ) : (
        <>
          {tab === 'requests' && (
            <section className="space-y-3">
              {requests.length === 0 ? (
                <div className="gamer-card p-8 text-center text-sm text-slate-500">
                  No verification requests submitted yet.
                </div>
              ) : (
                requests.map((req) => (
                  <div key={req.id} className="gamer-card p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{req.displayName}</span>
                          <span className="text-xs font-semibold text-green-700">
                            @{req.username}
                          </span>
                          <span className="text-xs font-semibold text-slate-500">
                            · Status: {req.status}
                          </span>
                        </div>
                        <p className="text-sm text-slate-700 mt-1.5">{req.reason}</p>
                        {req.proofLink && isValidSafeExternalUrl(req.proofLink) && (
                          <a
                            href={req.proofLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block text-xs font-semibold text-blue-600 hover:underline mt-1"
                          >
                            View Proof Link →
                          </a>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={actionBusy === req.id}
                          onClick={async () => {
                            setActionBusy(req.id);
                            try {
                              await adminReviewVerificationRequest(
                                req,
                                'approved',
                                noteByReq[req.id] || 'Approved by admin',
                                user.uid
                              );
                              await loadData();
                            } finally {
                              setActionBusy(null);
                            }
                          }}
                          className="min-h-[40px] px-4 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          disabled={actionBusy === req.id}
                          onClick={async () => {
                            setActionBusy(req.id);
                            try {
                              await adminReviewVerificationRequest(
                                req,
                                'rejected',
                                noteByReq[req.id] || 'Not eligible yet',
                                user.uid
                              );
                              await loadData();
                            } finally {
                              setActionBusy(null);
                            }
                          }}
                          className="min-h-[40px] px-4 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={noteByReq[req.id] ?? req.adminNote}
                      onChange={(e) =>
                        setNoteByReq((prev) => ({ ...prev, [req.id]: e.target.value }))
                      }
                      placeholder="Optional admin note..."
                      className="w-full min-h-[38px] px-3 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                ))
              )}
            </section>
          )}

          {tab === 'profiles' && (
            <section className="space-y-3">
              {profiles.length === 0 ? (
                <div className="gamer-card p-8 text-center text-sm text-slate-500">
                  No gamer profiles created yet.
                </div>
              ) : (
                profiles.map((p) => (
                  <div
                    key={p.id}
                    className="gamer-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-full border border-green-600/40 overflow-hidden bg-green-50 shrink-0 flex items-center justify-center">
                        {isValidSafeMediaSrc(p.avatarUrl) ? (
                          <img
                            src={p.avatarUrl}
                            alt={p.displayName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="font-display font-bold text-green-700">
                            {p.displayName.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onViewProfile(p.username)}
                            className="font-bold text-sm text-slate-900 hover:text-green-700 truncate cursor-pointer"
                          >
                            {p.displayName}
                          </button>
                          {p.isVerified && <VerifiedCheckBadge className="w-4 h-4 shrink-0" />}
                        </div>
                        <p className="text-xs text-slate-500 truncate">
                          @{p.username} · {p.mainGame || 'No main game'} ·{' '}
                          <span className="tabular-nums">{p.profileViews}</span> views
                          {p.isSuspended ? ' · Suspended' : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={actionBusy === p.id}
                        onClick={async () => {
                          setActionBusy(p.id);
                          try {
                            await adminToggleVerification(p.id, !p.isVerified);
                            await loadData();
                          } finally {
                            setActionBusy(null);
                          }
                        }}
                        className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer ${
                          p.isVerified
                            ? 'bg-green-50 border-green-200 text-green-800'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <BadgeCheck className="w-3.5 h-3.5" />
                        <span>{p.isVerified ? 'Verified' : 'Verify'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openAchievementsManager(p)}
                        className="min-h-[38px] px-3 rounded-xl text-xs font-semibold border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>Badges</span>
                      </button>

                      <button
                        type="button"
                        disabled={actionBusy === p.id}
                        onClick={async () => {
                          setActionBusy(p.id);
                          try {
                            await adminToggleSuspend(p.id, p.ownerId, !p.isSuspended);
                            await loadData();
                          } finally {
                            setActionBusy(null);
                          }
                        }}
                        className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer ${
                          p.isSuspended
                            ? 'bg-red-600 border-red-600 text-white'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-red-50 hover:text-red-700'
                        }`}
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>{p.isSuspended ? 'Unsuspend' : 'Suspend'}</span>
                      </button>

                      {confirmDeleteId === p.id ? (
                        <button
                          type="button"
                          disabled={actionBusy === p.id}
                          onClick={async () => {
                            setActionBusy(p.id);
                            try {
                              await adminDeleteProfile(p);
                              setConfirmDeleteId(null);
                              await loadData();
                            } finally {
                              setActionBusy(null);
                            }
                          }}
                          className="min-h-[38px] px-3 rounded-xl bg-red-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(p.id)}
                          aria-label={`Remove ${p.displayName}`}
                          className="min-h-[38px] min-w-[38px] rounded-xl border border-red-200 text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </section>
          )}

          {tab === 'users' && (
            <section className="space-y-3">
              {users.length === 0 ? (
                <div className="gamer-card p-8 text-center text-sm text-slate-500">
                  No registered user records yet.
                </div>
              ) : (
                users.map((u) => (
                  <div
                    key={u.uid}
                    className="gamer-card p-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                        <Users className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-slate-900 truncate">{u.displayName}</p>
                        <p className="text-xs text-slate-500 truncate">{u.email}</p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        u.isSuspended ? 'text-red-600' : 'text-green-700'
                      }`}
                    >
                      {u.isSuspended ? 'Suspended' : 'Active'}
                    </span>
                  </div>
                ))
              )}
            </section>
          )}
        </>
      )}

      {/* Admin Achievements Modal */}
      {achTargetProfile && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-lg max-h-[85vh] rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-slate-200 flex flex-col space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-green-600" />
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Manage Badges — @{achTargetProfile.username}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAchTargetProfile(null)}
                className="min-h-[40px] min-w-[40px] rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-2.5 flex-1">
              {achList.length === 0 ? (
                <p className="text-xs text-slate-500 py-2">No badges on this profile yet.</p>
              ) : (
                achList.map((a) => (
                  <div
                    key={a.id}
                    className="gamer-tile p-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <AchievementBadgeIllustration badgeType={a.badgeType} className="w-12 h-9 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">{a.title}</p>
                        <p className="text-xs text-slate-500 truncate">{a.description || a.awardedYear}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminDeleteAchievement(a.id);
                        setAchList((prev) => prev.filter((item) => item.id !== a.id));
                      }}
                      className="min-h-[36px] min-w-[36px] rounded-lg text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newAchTitle.trim()) return;
                await adminAddAchievement(
                  achTargetProfile,
                  newAchTitle,
                  newAchType,
                  newAchDesc,
                  newAchYear
                );
                const updated = await fetchBundleByProfileId(achTargetProfile.id);
                if (updated) setAchList(updated.achievements);
                setNewAchDesc('');
              }}
              className="pt-3 border-t border-slate-100 space-y-2.5"
            >
              <p className="text-xs font-bold text-slate-700">Assign New Achievement</p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={newAchTitle}
                  onChange={(e) => setNewAchTitle(e.target.value)}
                  placeholder="Title"
                  className="min-h-[40px] px-3 rounded-xl border border-slate-200 text-xs"
                />
                <select
                  value={newAchType}
                  onChange={(e) => setNewAchType(e.target.value as BadgeType)}
                  className="min-h-[40px] px-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  {BADGE_OPTIONS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newAchDesc}
                  onChange={(e) => setNewAchDesc(e.target.value)}
                  placeholder="Description (optional)"
                  className="flex-1 min-h-[40px] px-3 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  value={newAchYear}
                  onChange={(e) => setNewAchYear(e.target.value)}
                  placeholder="Year"
                  className="w-20 min-h-[40px] px-3 rounded-xl border border-slate-200 text-xs font-mono"
                />
                <button
                  type="submit"
                  className="min-h-[40px] px-4 rounded-xl bg-green-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
