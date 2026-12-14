import React from 'react';
import { Ban, LogOut, ShieldAlert } from 'lucide-react';

interface BannedAccountScreenProps {
  email?: string | null;
  reason?: string;
  onDismiss?: () => void;
}

export const BannedAccountScreen: React.FC<BannedAccountScreenProps> = ({
  email,
  reason,
  onDismiss,
}) => {
  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-[#140206]/90 p-6 text-center text-rose-100 backdrop-blur-md"
      role="alertdialog"
      aria-modal="true"
      aria-label="Account Suspended"
    >
      <div className="w-full max-w-md rounded-3xl border border-red-500/45 bg-[#19050a] p-8 shadow-[0_0_70px_rgba(239,68,68,0.3)]">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl border border-red-500/50 bg-red-500/15 text-red-400 shadow-[0_0_32px_rgba(239,68,68,0.4)]">
          <Ban className="h-8 w-8" />
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-500/12 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-red-300">
          <ShieldAlert className="h-3.5 w-3.5" />
          Access Restricted
        </div>
        <h1 className="mt-4 text-2xl font-black tracking-tight text-white">
          Your account has been suspended by Admin
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-rose-200/70">
          {reason ||
            'Access to Neon World Clock has been revoked for this account. You have been signed out automatically.'}
        </p>
        {email && (
          <div className="mt-4 rounded-xl border border-red-500/20 bg-[#120307]/85 px-3.5 py-2 font-mono text-xs text-rose-300">
            {email}
          </div>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-red-400/25 bg-[#24060d] px-5 py-3 text-xs font-bold text-rose-100 transition hover:border-red-400/55 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Return to Sign In
          </button>
        )}
      </div>
    </div>
  );
};
