import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Loader2, UserPlus } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { ProfileEditor } from './components/ProfileEditor';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';
import { SHOWCASE_PROFILE_BUNDLE } from './data/showcaseProfile';
import { auth } from './lib/firebase';
import { normalizeUsername } from './lib/validation';
import {
  checkAdminDoc,
  ensureUserRecord,
  fetchBundleByProfileId,
  fetchBundleByUsername,
  fetchInitialPublicProfile,
  incrementProfileView,
  isUserAdmin,
} from './services/gamerService';
import { FullGamerBundle } from './types/gamer';

type ActiveRoute = 'profile' | 'edit' | 'settings' | 'admin';

function parseUsernameFromLocation(): string | null {
  const params = new URLSearchParams(window.location.search);
  const queryUser = params.get('u');
  if (queryUser) return normalizeUsername(queryUser);

  const path = window.location.pathname.replace(/^\/+|\/+$/g, '');
  if (!path || path === 'admin' || path === 'edit' || path === 'settings' || path === 'login') return null;
  if (path.startsWith('@')) return normalizeUsername(path.slice(1));
  return normalizeUsername(path);
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [route, setRoute] = useState<ActiveRoute>('profile');
  const [activeBundle, setActiveBundle] = useState<FullGamerBundle>(SHOWCASE_PROFILE_BUNDLE);
  const [myBundle, setMyBundle] = useState<FullGamerBundle | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [notFoundUsername, setNotFoundUsername] = useState<string | null>(null);

  const [authOpen, setAuthOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const loadPublicProfileBySlug = useCallback(async (usernameSlug: string | null) => {
    setLoadingProfile(true);
    setNotFoundUsername(null);
    try {
      if (usernameSlug) {
        const found = await fetchBundleByUsername(usernameSlug);
        if (found) {
          setActiveBundle(found);
          incrementProfileView(found.profile);
        } else {
          setNotFoundUsername(usernameSlug);
        }
      } else {
        const initialPromise = fetchInitialPublicProfile();
        const timeoutFallback = new Promise<FullGamerBundle>((resolve) => {
          window.setTimeout(() => resolve(SHOWCASE_PROFILE_BUNDLE), 4000);
        });
        const initial = await Promise.race([initialPromise, timeoutFallback]);
        setActiveBundle(initial);
        incrementProfileView(initial.profile);
        initialPromise
          .then((fresh) => {
            if (fresh && fresh.profile.id !== initial.profile.id) {
              setActiveBundle(fresh);
            }
          })
          .catch(() => {
            // Showcase fallback already active
          });
      }
    } catch {
      setActiveBundle(SHOWCASE_PROFILE_BUNDLE);
    } finally {
      setLoadingProfile(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        try {
          if (firebaseUser.emailVerified) {
            await ensureUserRecord(firebaseUser);
          }
          const adminDoc = await checkAdminDoc(firebaseUser.uid);
          setIsAdmin(isUserAdmin(firebaseUser, adminDoc));
          const mine = await fetchBundleByProfileId(firebaseUser.uid);
          setMyBundle(mine);
        } catch {
          setMyBundle(null);
        }
      } else {
        setIsAdmin(false);
        setMyBundle(null);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const path = window.location.pathname.replace(/^\/+|\/+$/g, '');
    if (path === 'edit') setRoute('edit');
    else if (path === 'settings') setRoute('settings');
    else if (path === 'admin') setRoute('admin');
    else if (path === 'login') setAuthOpen(true);

    const slug = parseUsernameFromLocation();
    loadPublicProfileBySlug(slug);

    const handlePop = () => {
      const nextSlug = parseUsernameFromLocation();
      setRoute('profile');
      loadPublicProfileBySlug(nextSlug);
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, [loadPublicProfileBySlug]);

  useEffect(() => {
    const profileName = activeBundle.profile.displayName || 'Emon Vai';
    document.title = profileName;

    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = canonicalUrl;
  }, [activeBundle.profile.displayName]);

  const navigateToUsername = (username: string) => {
    const clean = normalizeUsername(username);
    window.history.pushState({}, '', `/@${clean}`);
    setRoute('profile');
    loadPublicProfileBySlug(clean);
  };

  const isOwnProfile = Boolean(user && activeBundle.profile.ownerId === user.uid);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-white text-slate-900 flex flex-col">
        {loadingProfile || !authReady ? (
          <div className="flex-1 flex items-center justify-center py-24">
            <div className="flex items-center gap-2.5 text-sm font-medium text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin text-green-600" />
              <span>Loading Gamer Identity...</span>
            </div>
          </div>
        ) : route === 'edit' && user ? (
          <ProfileEditor
            user={user}
            existingBundle={myBundle}
            onSaved={(saved) => {
              setMyBundle(saved);
              setActiveBundle(saved);
              window.history.pushState({}, '', `/@${saved.profile.username}`);
              setRoute('profile');
            }}
            onCancel={() => setRoute('profile')}
          />
        ) : route === 'settings' && user ? (
          <SettingsView
            user={user}
            isAdmin={isAdmin}
            myBundle={myBundle}
            onUpdated={(updated) => {
              setMyBundle(updated);
              if (activeBundle.profile.id === updated.profile.id) {
                setActiveBundle(updated);
              }
            }}
            onEditProfile={() => setRoute('edit')}
            onOpenAdmin={() => setRoute('admin')}
            onBack={() => setRoute('profile')}
          />
        ) : route === 'admin' && user && isAdmin ? (
          <AdminDashboard
            user={user}
            onBack={() => setRoute('settings')}
            onViewProfile={(username) => navigateToUsername(username)}
          />
        ) : notFoundUsername ? (
          <main className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
            <div className="gamer-card p-7 space-y-3">
              <h1 className="font-display text-xl font-extrabold text-slate-900">
                Profile @{notFoundUsername} Not Found
              </h1>
              <p className="text-sm text-slate-600">
                This Gamer Bio username hasn&apos;t been claimed yet or is currently private.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    window.history.pushState({}, '', '/');
                    loadPublicProfileBySlug(null);
                  }}
                  className="min-h-[44px] px-5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                >
                  View Featured Profile
                </button>
                <button
                  type="button"
                  onClick={() => (user ? setRoute('edit') : setAuthOpen(true))}
                  className="min-h-[44px] px-5 rounded-2xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Claim @{notFoundUsername}</span>
                </button>
              </div>
            </div>
          </main>
        ) : (
          <ProfileView
            bundle={activeBundle}
            isOwnProfile={isOwnProfile}
            onEditClick={() => setRoute('edit')}
          />
        )}

        <AuthModal
          open={authOpen}
          onClose={() => setAuthOpen(false)}
          onSuccess={async () => {
            const current = auth.currentUser;
            if (current) {
              const existing = await fetchBundleByProfileId(current.uid);
              setMyBundle(existing);
              if (!existing) {
                setRoute('edit');
              } else {
                setActiveBundle(existing);
                window.history.pushState({}, '', `/@${existing.profile.username}`);
                setRoute('profile');
              }
            }
          }}
        />

        <PrivacyPolicyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
      </div>
    </ErrorBoundary>
  );
}
