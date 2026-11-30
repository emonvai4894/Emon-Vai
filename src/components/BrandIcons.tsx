import React from 'react';
import { BadgeType, SocialPlatform } from '../types/gamer';

export function GamerBioLogoIcon({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 56" fill="none" className={className} aria-hidden="true">
      {/* Golden Crown */}
      <path
        d="M17 17L21 7L28 13L32 5L36 13L43 7L47 17H17Z"
        fill="#FACC15"
        stroke="#CA8A04"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="21" cy="6.5" r="1.7" fill="#FDE047" />
      <circle cx="32" cy="4.5" r="1.9" fill="#FDE047" />
      <circle cx="43" cy="6.5" r="1.7" fill="#FDE047" />
      {/* Green Game Controller */}
      <path
        d="M17 20C11.5 20 7.5 24.4 6.3 31.2L4.7 40.5C3.9 45.2 7.5 49.4 12.1 48.9C15.1 48.6 17.6 46.5 19.3 43.7L21.5 40H42.5L44.7 43.7C46.4 46.5 48.9 48.6 51.9 48.9C56.5 49.4 60.1 45.2 59.3 40.5L57.7 31.2C56.5 24.4 52.5 20 47 20H17Z"
        fill="#16A34A"
      />
      <path
        d="M17 22C12.7 22 9.4 25.6 8.3 31.5L6.8 40C6.3 43.1 8.7 46 11.8 45.7C13.9 45.5 15.7 43.9 17 41.7L19.8 37.2H44.2L47 41.7C48.3 43.9 50.1 45.5 52.2 45.7C55.3 46 57.7 43.1 57.2 40L55.7 31.5C54.6 25.6 51.3 22 47 22H17Z"
        fill="#22C55E"
        fillOpacity="0.28"
      />
      {/* D-pad */}
      <rect x="16.5" y="27" width="4" height="10" rx="1.3" fill="#FFFFFF" />
      <rect x="13.5" y="30" width="10" height="4" rx="1.3" fill="#FFFFFF" />
      {/* Action Buttons */}
      <circle cx="45.5" cy="28" r="2.1" fill="#FFFFFF" />
      <circle cx="49.5" cy="32" r="2.1" fill="#FFFFFF" />
      <circle cx="41.5" cy="32" r="2.1" fill="#FFFFFF" />
      <circle cx="45.5" cy="36" r="2.1" fill="#FFFFFF" />
    </svg>
  );
}

export function VerifiedCheckBadge({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-label="Verified Gamer">
      <path
        d="M12 2L14.5 3.6L17.4 3.4L18.8 6L21.3 7.5L21.1 10.4L22.6 12.9L21.1 15.4L21.3 18.3L18.8 19.8L17.4 22.4L14.5 22.2L12 23.8L9.5 22.2L6.6 22.4L5.2 19.8L2.7 18.3L2.9 15.4L1.4 12.9L2.9 10.4L2.7 7.5L5.2 6L6.6 3.4L9.5 3.6L12 2Z"
        fill="#16A34A"
      />
      <path
        d="M8.5 12.8L10.8 15.1L15.8 9.8"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SocialPlatformIcon({ platform, className = 'w-7 h-7' }: { platform: SocialPlatform; className?: string }) {
  switch (platform) {
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#1877F2" />
          <path
            d="M13.5 19.5V12.8H15.7L16 10.2H13.5V8.6C13.5 7.8 13.7 7.3 14.8 7.3H16.1V5C15.8 5 15 4.9 14.1 4.9C12.1 4.9 10.8 6.1 10.8 8.3V10.2H8.6V12.8H10.8V19.5H13.5Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="#FF0000" />
          <path d="M10 8.8L15.8 12L10 15.2V8.8Z" fill="#FFFFFF" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="igGrad" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F58529" />
              <stop offset="50%" stopColor="#DD2A7B" />
              <stop offset="100%" stopColor="#515BD4" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#igGrad)" />
          <rect x="5.5" y="5.5" width="13" height="13" rx="4" stroke="#FFFFFF" strokeWidth="1.7" fill="none" />
          <circle cx="12" cy="12" r="3.1" stroke="#FFFFFF" strokeWidth="1.7" fill="none" />
          <circle cx="16.2" cy="7.8" r="1" fill="#FFFFFF" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5.5" fill="#0F172A" />
          <path
            d="M14.3 6.2C14.7 7.6 15.8 8.7 17.2 9V11.2C16.1 11.2 15.1 10.8 14.3 10.2V14.4C14.3 16.9 12.3 18.8 9.8 18.8C7.4 18.8 5.5 16.9 5.5 14.5C5.5 12.1 7.4 10.2 9.8 10.2C10.1 10.2 10.4 10.2 10.7 10.3V12.6C10.4 12.5 10.1 12.4 9.8 12.4C8.7 12.4 7.8 13.3 7.8 14.5C7.8 15.6 8.7 16.5 9.8 16.5C11 16.5 11.9 15.7 11.9 14.4V6.2H14.3Z"
            fill="#FFFFFF"
          />
          <path
            d="M14.7 6.2C15.1 7.6 16.2 8.7 17.6 9"
            stroke="#25F4EE"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M9.8 18.8C11.9 18.8 13.7 17.4 14.2 15.4"
            stroke="#FE2C55"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'discord':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="6" fill="#5865F2" />
          <path
            d="M16.9 8.1C15.9 7.6 14.8 7.3 13.7 7.1L13.3 7.9C12.4 7.8 11.6 7.8 10.7 7.9L10.3 7.1C9.2 7.3 8.1 7.6 7.1 8.1C5.1 11.1 4.6 14 4.8 16.8C6.1 17.8 7.4 18.4 8.7 18.8L9.4 17.6C8.8 17.4 8.3 17.1 7.8 16.8L8.2 16.5C9.5 17.1 10.9 17.4 12 17.4C13.1 17.4 14.5 17.1 15.8 16.5L16.2 16.8C15.7 17.1 15.2 17.4 14.6 17.6L15.3 18.8C16.6 18.4 17.9 17.8 19.2 16.8C19.5 13.6 18.7 10.7 16.9 8.1ZM9.8 14.8C9.1 14.8 8.5 14.1 8.5 13.3C8.5 12.5 9.1 11.8 9.8 11.8C10.5 11.8 11.1 12.5 11.1 13.3C11.1 14.1 10.5 14.8 9.8 14.8ZM14.2 14.8C13.5 14.8 12.9 14.1 12.9 13.3C12.9 12.5 13.5 11.8 14.2 11.8C14.9 11.8 15.5 12.5 15.5 13.3C15.5 14.1 14.9 14.8 14.2 14.8Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'twitch':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5.5" fill="#9146FF" />
          <path d="M7.2 6L6 8.5V16.8H9V18.8L11 16.8H13.5L17.5 12.8V6H7.2ZM16 12.1L13.8 14.3H11L9.2 16.1V14.3H7.5V7.5H16V12.1Z" fill="#FFFFFF" />
          <rect x="13.2" y="9" width="1.4" height="3.5" fill="#FFFFFF" />
          <rect x="10.2" y="9" width="1.4" height="3.5" fill="#FFFFFF" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#0F172A" />
          <path
            d="M15.8 6.5H18L13.2 11.9L18.8 17.5H14.4L11 13.8L7.1 17.5H4.9L10 11.7L4.7 6.5H9.2L12.3 9.9L15.8 6.5ZM15 16.2H16.2L8.5 7.7H7.2L15 16.2Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#22C55E" />
          <path
            d="M12 5.8C8.6 5.8 5.8 8.5 5.8 11.9C5.8 13.1 6.2 14.3 6.8 15.2L6.1 18L9 17.3C9.9 17.8 10.9 18.1 12 18.1C15.4 18.1 18.2 15.3 18.2 11.9C18.2 8.5 15.4 5.8 12 5.8ZM15.2 14.3C15 14.8 14.2 15.2 13.7 15.3C13.2 15.4 12.6 15.4 11.1 14.8C9.2 14 8 12.1 7.9 12C7.8 11.8 7 10.8 7 9.7C7 8.6 7.6 8.1 7.8 7.9C8 7.7 8.3 7.6 8.5 7.6H9C9.2 7.6 9.4 7.7 9.6 8.1C9.8 8.6 10.3 9.8 10.4 9.9C10.5 10.1 10.5 10.3 10.3 10.5C10.1 10.7 9.9 10.9 9.8 11.1C9.6 11.3 9.5 11.4 9.7 11.7C9.9 12 10.5 13 11.5 13.8C12.7 14.8 13.6 15.1 13.9 15.2C14.2 15.3 14.4 15.2 14.6 15C14.8 14.8 15.3 14.2 15.5 13.9C15.7 13.7 15.9 13.7 16.2 13.8C16.5 13.9 17.6 14.5 17.8 14.6C18.1 14.7 18.2 14.8 18.3 15C18.3 15.2 18.2 15.8 15.2 14.3Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'telegram':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#0EA5E9" />
          <path
            d="M17.2 7.4L15.1 17.3C14.9 18 14.5 18.2 13.9 17.9L10.7 15.5L9.2 17C9 17.2 8.8 17.3 8.5 17.3L8.7 14L14.7 8.6C15 8.4 14.6 8.2 14.3 8.4L6.9 13.1L3.7 12.1C3 11.9 3 11.4 3.8 11.1L16.2 6.3C16.8 6.1 17.4 6.5 17.2 7.4Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'website':
    default:
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="10.5" fill="#2563EB" />
          <ellipse cx="12" cy="12" rx="4.5" ry="9.5" stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
          <line x1="2.5" y1="9" x2="21.5" y2="9" stroke="#FFFFFF" strokeWidth="1.4" />
          <line x1="2.5" y1="15" x2="21.5" y2="15" stroke="#FFFFFF" strokeWidth="1.4" />
          <line x1="12" y1="2" x2="12" y2="22" stroke="#FFFFFF" strokeWidth="1.4" />
        </svg>
      );
  }
}

export function AchievementBadgeIllustration({
  badgeType,
  className = 'w-20 h-14',
}: {
  badgeType: BadgeType;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 96 64" fill="none" className={className} aria-hidden="true">
      {/* Left Golden Laurel Wreath */}
      <path
        d="M27 52C17 47 12 36 14 23C16 14 21 9 27 7"
        stroke="#EAB308"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <ellipse cx="15" cy="41" rx="4" ry="2.2" transform="rotate(-35 15 41)" fill="#FACC15" />
      <ellipse cx="12.5" cy="33" rx="4.2" ry="2.2" transform="rotate(-15 12.5 33)" fill="#FACC15" />
      <ellipse cx="13" cy="24" rx="4.2" ry="2.2" transform="rotate(10 13 24)" fill="#FACC15" />
      <ellipse cx="16.5" cy="15.5" rx="4" ry="2.1" transform="rotate(35 16.5 15.5)" fill="#FACC15" />
      <ellipse cx="22.5" cy="9.5" rx="3.5" ry="2" transform="rotate(55 22.5 9.5)" fill="#FACC15" />

      {/* Right Golden Laurel Wreath */}
      <path
        d="M69 52C79 47 84 36 82 23C80 14 75 9 69 7"
        stroke="#EAB308"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <ellipse cx="81" cy="41" rx="4" ry="2.2" transform="rotate(35 81 41)" fill="#FACC15" />
      <ellipse cx="83.5" cy="33" rx="4.2" ry="2.2" transform="rotate(15 83.5 33)" fill="#FACC15" />
      <ellipse cx="83" cy="24" rx="4.2" ry="2.2" transform="rotate(-10 83 24)" fill="#FACC15" />
      <ellipse cx="79.5" cy="15.5" rx="4" ry="2.1" transform="rotate(-35 79.5 15.5)" fill="#FACC15" />
      <ellipse cx="73.5" cy="9.5" rx="3.5" ry="2" transform="rotate(-55 73.5 9.5)" fill="#FACC15" />

      {/* Center Emblem by Badge Type */}
      {badgeType === 'top_player' && (
        <g>
          <polygon
            points="48,10 66,20 66,42 48,54 30,42 30,20"
            fill="#0F172A"
            stroke="#F59E0B"
            strokeWidth="3"
          />
          <path d="M38 38L39.5 26L44.5 31L48 23L51.5 31L56.5 26L58 38H38Z" fill="#FACC15" />
        </g>
      )}

      {badgeType === 'pro_gamer' && (
        <g>
          <polygon
            points="48,10 66,18 64,40 48,54 32,40 30,18"
            fill="#6D28D9"
            stroke="#FBBF24"
            strokeWidth="2.8"
          />
          <polygon
            points="48,20 51.4,27.2 59.3,28.2 53.5,33.7 55,41.5 48,37.7 41,41.5 42.5,33.7 36.7,28.2 44.6,27.2"
            fill="#FDE047"
          />
        </g>
      )}

      {badgeType === 'on_fire' && (
        <g>
          <path
            d="M49 9C51 16 58 20 60 28C62 36 58 51 48 52C38 52 34 41 35 32C36 25 40 22 41 18C42 22 44 24 45 24C44 18 46 13 49 9Z"
            fill="#EA580C"
          />
          <path
            d="M48 22C50 26 54 30 54 37C54 44 51 49 47.5 49C43 49 40 43 41 36C41.5 31 44 27 48 22Z"
            fill="#FACC15"
          />
        </g>
      )}

      {badgeType === 'legend' && (
        <g>
          <polygon points="36,15 60,15 68,26 48,52 28,26" fill="#2563EB" stroke="#93C5FD" strokeWidth="2" />
          <polygon points="36,15 60,15 55,26 41,26" fill="#60A5FA" />
          <polygon points="41,26 55,26 48,52" fill="#3B82F6" />
          <polygon points="28,26 41,26 48,52" fill="#1D4ED8" />
        </g>
      )}

      {badgeType === 'champion' && (
        <g>
          <path d="M36 16H60V29C60 36 55 41 48 41C41 41 36 36 36 29V16Z" fill="#F59E0B" />
          <path d="M36 19H30C30 26 33 30 37 30" stroke="#D97706" strokeWidth="2.5" fill="none" />
          <path d="M60 19H66C66 26 63 30 59 30" stroke="#D97706" strokeWidth="2.5" fill="none" />
          <rect x="45.5" y="40" width="5" height="7" fill="#D97706" />
          <rect x="39" y="47" width="18" height="5" rx="2" fill="#B45309" />
        </g>
      )}

      {badgeType === 'veteran' && (
        <g>
          <circle cx="48" cy="32" r="18" fill="#16A34A" stroke="#FACC15" strokeWidth="3" />
          <path d="M40 32L45.5 37.5L56.5 26.5" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}
