import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Loader2, LogIn, LogOut, Search, Settings, ShieldCheck, UserPen, X } from 'lucide-react';
import { searchPublicProfiles } from '../services/gamerService';
import { GamerProfile, getCountryFlag } from '../types/gamer';
import { VerifiedCheckBadge } from './BrandIcons';
import { isValidSafeMediaSrc } from '../lib/validation';

interface SearchModalProps {
  open: boolean;
  isAuthenticated: boolean;
  onClose: () => void;
  onSelectUsername: (username: string) => void;
  onOpenAuth: () => void;
  onOpenEdit: () => void;
  onOpenSettings: () => void;
  onOpenPrivacy: () => void;
  onLogout: () => void;
}

export function SearchModal({
  open,
  isAuthenticated,
  onClose,
  onSelectUsername,
  onOpenAuth,
  onOpenEdit,
  onOpenSettings,
  onOpenPrivacy,
  onLogout,
}: SearchModalProps) {
  const [queryText, setQueryText] = useState('');
  const [results, setResults] = useState<GamerProfile[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const list = await searchPublicProfiles(queryText);
        if (active) setResults(list);
      } catch {
        if (active) setResults([]);
      } finally {
        if (active) setLoading(false);
      }
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [open, queryText]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-start justify-center p-3 sm:pt-16">
      <div className="bg-white w-full max-w-lg rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[84vh]">
        <div className="p-4 border-b border-slate-100 flex items-center gap-3">
          <Search className="w-5 h-5 text-green-600 shrink-0" />
          <input
            type="text"
            autoFocus
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search by Gamer Name, @username, or profile URL..."
            className="flex-1 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="min-h-[40px] min-w-[40px] rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-3 space-y-2 flex-1">
          {loading ? (
            <div className="py-10 flex items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-green-600" />
              <span>Searching public profiles...</span>
            </div>
          ) : results.length === 0 ? (
            <div className="py-10 text-center space-y-1">
              <p className="text-sm font-semibold text-slate-700">No matching gamer profiles</p>
              <p className="text-xs text-slate-500">
                Try another gamer name, @username, or paste a full gamerbio.com/@username link.
              </p>
            </div>
          ) : (
            results.map((profile) => {
              const flag = getCountryFlag(profile.countryCode, profile.country);
              return (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => {
                    onSelectUsername(profile.username);
                    onClose();
                  }}
                  className="w-full p-3 rounded-2xl border border-slate-100 hover:border-green-200 hover:bg-green-50/40 flex items-center gap-3 text-left transition-colors cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-full border border-green-600/40 overflow-hidden bg-green-50 shrink-0 flex items-center justify-center">
                    {isValidSafeMediaSrc(profile.avatarUrl) ? (
                      <img
                        src={profile.avatarUrl}
                        alt={profile.displayName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-display font-bold text-green-700">
                        {profile.displayName.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-sm text-slate-900 truncate">
                        {profile.displayName}
                      </span>
                      {profile.isVerified && <VerifiedCheckBadge className="w-4 h-4 shrink-0" />}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                      <span className="text-green-700 font-semibold">@{profile.username}</span>
                      {profile.country && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {profile.country} {flag}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              );
            })
          )}
        </div>

        {/* Account Quick Actions inside Search Drawer (No Header Menu needed) */}
        <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenEdit();
                  }}
                  className="min-h-[36px] px-3 rounded-xl bg-green-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <UserPen className="w-3.5 h-3.5" />
                  <span>Edit Bio</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSettings();
                  }}
                  className="min-h-[36px] px-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Settings</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onLogout();
                  }}
                  className="min-h-[36px] px-3 rounded-xl text-red-600 hover:bg-red-50 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAuth();
                }}
                className="min-h-[36px] px-3.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In / Create Bio</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPrivacy();
            }}
            className="text-xs font-medium text-slate-500 hover:text-slate-800 inline-flex items-center gap-1 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Privacy</span>
          </button>
        </div>
      </div>
    </div>
  );
}
