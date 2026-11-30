import React from 'react';
import { Search } from 'lucide-react';
import { GamerBioLogoIcon } from './BrandIcons';

export type ActiveRoute = 'profile' | 'edit' | 'settings' | 'admin';

interface HeaderProps {
  onNavigateProfile: () => void;
  onOpenSearch: () => void;
}

export function Header({ onNavigateProfile, onOpenSearch }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-4xl mx-auto px-3.5 sm:px-5 h-13 sm:h-14 flex items-center justify-between gap-3">
        {/* Left: Crown Controller Icon Only */}
        <button
          type="button"
          onClick={onNavigateProfile}
          aria-label="Go to profile"
          className="flex items-center justify-center group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 rounded-xl p-1"
        >
          <GamerBioLogoIcon className="w-10 h-9 shrink-0 transition-transform duration-200 group-hover:scale-105" />
        </button>

        {/* Right: Search Icon Only */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search gamer profiles"
            className="min-h-[40px] min-w-[40px] rounded-full bg-slate-50 hover:bg-green-50 border border-slate-200/80 text-green-700 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
          >
            <Search className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
