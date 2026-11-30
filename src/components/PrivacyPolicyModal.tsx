import React from 'react';
import { ShieldCheck, X } from 'lucide-react';

interface PrivacyPolicyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyPolicyModal({ open, onClose }: PrivacyPolicyModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg max-h-[84vh] rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-slate-200 flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-green-600" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              GAMER BIO Privacy Policy
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close privacy policy"
            className="min-h-[40px] min-w-[40px] rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto py-4 space-y-3 text-sm text-slate-700 leading-relaxed">
          <p>
            <strong>Public Gaming Identity:</strong> Information you add to your Gamer Bio card
            (display name, username, country, tagline, biography, gaming IDs, social links, and
            achievements) is visible on your public profile URL when your profile visibility is set
            to Public.
          </p>
          <p>
            <strong>Private Account Data:</strong> Your email address and authentication credentials
            are stored privately and isolated from public profile reads. They are never shown on
            your public Gamer Bio page.
          </p>
          <p>
            <strong>Verification & Safety:</strong> Verified badges are granted exclusively after
            admin review. Abusive, impersonated, or fraudulent profiles may be suspended or removed
            to keep gamer identities authentic.
          </p>
          <p>
            <strong>Your Control:</strong> You can edit any profile field, switch your profile to
            Private in Settings, or update your social links and achievements at any time.
          </p>
        </div>
      </div>
    </div>
  );
}
