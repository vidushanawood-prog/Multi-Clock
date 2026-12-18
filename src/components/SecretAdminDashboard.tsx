import React, { useEffect, useMemo, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Crown,
  LogOut,
  Receipt,
  Search,
  Shield,
  ShieldAlert,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  adminDeleteUserProfile,
  adminSetUserBanned,
  adminSetUserPlan,
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  isVerifiedBootstrappedAdmin,
  subscribeToAllUsers,
  type FirestoreUserProfile,
} from '../lib/firebase';
import {
  adminUpdateReceiptCodeStatus,
  subscribeToAllReceiptCodes,
  type FirestorePaymentReceiptCode,
  type ReceiptCodeStatus,
} from '../services/paymentReceiptCode';
import { formatReceiptDateTime, formatShortDate, getDaysRemaining, isProActive } from '../services/subscription';

interface SecretAdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  currentUserEmail: string | null;
  currentUserUid: string | null;
  isFirebaseSignedIn?: boolean;
  isEmailVerified?: boolean;
  onSignOutAndSwitch?: () => void;
}

export const SecretAdminDashboard: React.FC<SecretAdminDashboardProps> = ({
  isOpen,
  onClose,
  currentUserEmail,
  currentUserUid,
  isFirebaseSignedIn = false,
  isEmailVerified = false,
  onSignOutAndSwitch,
}) => {
  const [users, setUsers] = useState<FirestoreUserProfile[]>([]);
  const [receiptCodes, setReceiptCodes] = useState<FirestorePaymentReceiptCode[]>([]);
  const [adminSection, setAdminSection] = useState<'users' | 'receipts'>('users');
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'pro' | 'free' | 'banned'>('all');
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [busyCodeId, setBusyCodeId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmDeleteUser, setConfirmDeleteUser] = useState<FirestoreUserProfile | null>(null);

  const hasAdminEmail =
    Boolean(currentUserEmail) &&
    currentUserEmail?.trim().toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

  const isVerifiedAdmin = Boolean(
    isFirebaseSignedIn &&
      isEmailVerified &&
      hasAdminEmail &&
      isVerifiedBootstrappedAdmin()
  );

  useEffect(() => {
    if (!isOpen) return;

    if (!isVerifiedAdmin) {
      setUsers([]);
      setReceiptCodes([]);
      setLoading(false);
      if (!isFirebaseSignedIn) {
        setSyncError(
          `Firestore Admin access is restricted to verified owner account (${BOOTSTRAPPED_ADMIN_EMAIL}). Please sign in with your admin email to manage live users.`
        );
      } else if (!hasAdminEmail) {
        setSyncError(
          `Currently signed in as ${currentUserEmail || 'another user'}. Firestore Admin access is restricted to verified owner account (${BOOTSTRAPPED_ADMIN_EMAIL}).`
        );
      } else {
        setSyncError(
          `Your admin email (${BOOTSTRAPPED_ADMIN_EMAIL}) is not verified yet. Please verify your email in Account settings to unlock live Firestore admin controls.`
        );
      }
      return;
    }

    let cancelled = false;
    let unsubscribeUsers: (() => void) | null = null;
    let unsubscribeCodes: (() => void) | null = null;

    setLoading(true);
    setSyncError(null);

    const startAdminListeners = async () => {
      // Refresh ID token so Firestore security rules always see email_verified: true
      try {
        await auth?.currentUser?.getIdToken(true);
      } catch {
        // Proceed with existing token if offline/transient refresh error
      }

      if (cancelled || !isVerifiedBootstrappedAdmin()) {
        return;
      }

      unsubscribeUsers = subscribeToAllUsers(
        (list) => {
          if (cancelled) return;
          setUsers(list);
          setLoading(false);
          setSyncError(null);
        },
        (err) => {
          if (cancelled) return;
          setLoading(false);
          const msg = err?.message || 'Unable to sync users from Firestore.';
          if (msg.toLowerCase().includes('permission')) {
            setSyncError(
              `Firestore Admin access is restricted to verified owner account (${BOOTSTRAPPED_ADMIN_EMAIL}). Please sign in with your admin email to manage live users.`
            );
          } else {
            setSyncError(msg);
          }
        }
      );

      unsubscribeCodes = subscribeToAllReceiptCodes(
        (codes) => {
          if (cancelled) return;
          setReceiptCodes(codes);
        },
        () => {
          // Permission notice is already surfaced via subscribeToAllUsers
        }
      );
    };

    void startAdminListeners();

    return () => {
      cancelled = true;
      unsubscribeUsers?.();
      unsubscribeCodes?.();
    };
  }, [isOpen, isVerifiedAdmin, isFirebaseSignedIn, hasAdminEmail, currentUserEmail, currentUserUid]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const stats = useMemo(() => {
    const total = users.length;
    const pro = users.filter((u) => isProActive(u)).length;
    const banned = users.filter((u) => Boolean(u.isBanned)).length;
    const free = total - pro;
    return { total, pro, free, banned };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (filterTab === 'pro' && !isProActive(u)) return false;
      if (filterTab === 'free' && isProActive(u)) return false;
      if (filterTab === 'banned' && !u.isBanned) return false;
      if (!q) return true;
      return (
        u.email.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q) ||
        u.uid.toLowerCase().includes(q)
      );
    });
  }, [users, searchQuery, filterTab]);

  const filteredReceiptCodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return receiptCodes;
    return receiptCodes.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.countryName.toLowerCase().includes(q)
    );
  }, [receiptCodes, searchQuery]);

  if (!isOpen) return null;

  const handleSetReceiptStatus = async (
    item: FirestorePaymentReceiptCode,
    status: ReceiptCodeStatus
  ) => {
    setBusyCodeId(item.code);
    try {
      await adminUpdateReceiptCodeStatus(item.code, status);
      setToast({
        kind: 'ok',
        text: `Receipt code ${item.code} marked as ${status.toUpperCase()}.`,
      });
    } catch (err) {
      setToast({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to update receipt code.',
      });
    } finally {
      setBusyCodeId(null);
    }
  };

  const handleTogglePlan = async (target: FirestoreUserProfile) => {
    setBusyUid(target.uid);
    const nextPlan = isProActive(target) ? 'free' : 'pro';
    try {
      await adminSetUserPlan(target, nextPlan);
      setToast({
        kind: 'ok',
        text:
          nextPlan === 'pro'
            ? `${target.email} upgraded to Neon Pro (30 Days) — celebration queued!`
            : `${target.email} downgraded to Free Plan.`,
      });
    } catch (err) {
      setToast({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to update plan.',
      });
    } finally {
      setBusyUid(null);
    }
  };

  const handleToggleBan = async (target: FirestoreUserProfile) => {
    if (target.uid === currentUserUid) {
      setToast({ kind: 'err', text: 'You cannot ban your own active Admin account.' });
      return;
    }
    setBusyUid(target.uid);
    const nextBanned = !target.isBanned;
    try {
      await adminSetUserBanned(target, nextBanned);
      setToast({
        kind: 'ok',
        text: nextBanned
          ? `${target.email} has been banned and locked out immediately.`
          : `${target.email} has been unbanned.`,
      });
    } catch (err) {
      setToast({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to update ban status.',
      });
    } finally {
      setBusyUid(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteUser) return;
    if (confirmDeleteUser.uid === currentUserUid) {
      setToast({ kind: 'err', text: 'You cannot remove your own active Admin account.' });
      setConfirmDeleteUser(null);
      return;
    }
    const target = confirmDeleteUser;
    setConfirmDeleteUser(null);
    setBusyUid(target.uid);
    try {
      await adminDeleteUserProfile(target.uid);
      setToast({ kind: 'ok', text: `Removed user record for ${target.email}.` });
    } catch (err) {
      setToast({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to remove user.',
      });
    } finally {
      setBusyUid(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[115] flex flex-col bg-[#040f09]/96 text-emerald-50 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label="Secret Admin Dashboard"
    >
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/25 bg-[#071a10]/92 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-emerald-400/45 bg-gradient-to-br from-emerald-500/25 via-[#0b2417] to-teal-500/25 text-emerald-300 shadow-[0_0_24px_rgba(16,185,129,0.35)]">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold tracking-tight text-white sm:text-lg">
                Neon Admin Command Center
              </h1>
              <span className="rounded-md border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                Live Firestore
              </span>
            </div>
            <p className="text-xs text-emerald-200/70">
              Real-time user subscriptions, 30-day Pro grants &amp; moderation controls
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {currentUserEmail && (
            <span className="hidden rounded-xl border border-emerald-400/20 bg-[#0b2417]/85 px-3 py-1.5 text-xs text-emerald-100 sm:inline-block">
              Signed in: <strong className="text-emerald-300">{currentUserEmail}</strong>
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/25 bg-[#0b2417] px-3.5 py-2 text-xs font-semibold text-emerald-100 transition hover:border-emerald-400/60 hover:text-white"
          >
            <X className="h-4 w-4" />
            Exit Admin
          </button>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-5">
          {/* Toast notification */}
          {toast && (
            <div
              className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-medium shadow-lg ${
                toast.kind === 'ok'
                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                  : 'border-amber-500/40 bg-amber-500/15 text-amber-200'
              }`}
            >
              {toast.kind === 'ok' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <ShieldAlert className="h-4 w-4 shrink-0" />
              )}
              <span>{toast.text}</span>
            </div>
          )}

          {/* KPI Stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-emerald-400/20 bg-[#071a10]/80 p-4">
              <div className="flex items-center justify-between text-xs text-emerald-200/75">
                <span>Total Users</span>
                <Users className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="mt-2 font-mono text-2xl font-black text-white">{stats.total}</div>
            </div>
            <div className="rounded-2xl border border-emerald-400/35 bg-emerald-950/35 p-4">
              <div className="flex items-center justify-between text-xs text-emerald-300">
                <span>Active Pro</span>
                <Crown className="h-4 w-4 text-amber-400" />
              </div>
              <div className="mt-2 font-mono text-2xl font-black text-emerald-200">{stats.pro}</div>
            </div>
            <div className="rounded-2xl border border-emerald-400/20 bg-[#071a10]/80 p-4">
              <div className="flex items-center justify-between text-xs text-emerald-200/75">
                <span>Free Plan</span>
                <Sparkles className="h-4 w-4 text-teal-300/75" />
              </div>
              <div className="mt-2 font-mono text-2xl font-black text-emerald-100">{stats.free}</div>
            </div>
            <div className="rounded-2xl border border-amber-500/35 bg-amber-950/25 p-4">
              <div className="flex items-center justify-between text-xs text-amber-300">
                <span>Banned</span>
                <Ban className="h-4 w-4 text-amber-400" />
              </div>
              <div className="mt-2 font-mono text-2xl font-black text-amber-200">{stats.banned}</div>
            </div>
          </div>

          {/* Permission / Non-Admin Session Notice */}
          {syncError && (
            <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-5 text-sm text-amber-100">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                <div className="space-y-2">
                  <p className="font-semibold text-amber-200">Admin Account Authentication Required</p>
                  <p className="text-xs leading-relaxed text-amber-100/90">{syncError}</p>
                  {!isVerifiedAdmin && onSignOutAndSwitch && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSignOutAndSwitch();
                      }}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-[#04120b] transition hover:bg-amber-300"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      {isFirebaseSignedIn ? 'Switch to Admin Account' : 'Sign In as Admin'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Top Section Switcher: Users vs Anti-Reuse Receipt Codes */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAdminSection('users')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                adminSection === 'users'
                  ? 'border border-emerald-400/60 bg-emerald-500/25 text-emerald-100'
                  : 'border border-emerald-400/20 bg-[#071a10]/85 text-emerald-200/75 hover:text-white'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Users ({stats.total})
            </button>
            <button
              type="button"
              onClick={() => setAdminSection('receipts')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                adminSection === 'receipts'
                  ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                  : 'border border-emerald-400/20 bg-[#071a10]/85 text-emerald-200/75 hover:text-white'
              }`}
            >
              <Receipt className="h-3.5 w-3.5" />
              Receipt Codes ({receiptCodes.length})
            </button>
          </div>

          {/* Search + Filter Controls */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-300/70" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  adminSection === 'users'
                    ? 'Search users by email, name, or UID...'
                    : 'Search receipt codes by NWC code, email, phone, or country...'
                }
                className="w-full rounded-2xl border border-emerald-400/25 bg-[#071a10]/90 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-emerald-200/45 focus:border-emerald-400/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
              />
            </div>

            {adminSection === 'users' && (
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: `All (${stats.total})` },
                    { id: 'pro', label: `Pro (${stats.pro})` },
                    { id: 'free', label: `Free (${stats.free})` },
                    { id: 'banned', label: `Banned (${stats.banned})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterTab(tab.id)}
                    className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      filterTab === tab.id
                        ? 'border border-emerald-400/60 bg-emerald-500/25 text-emerald-100'
                        : 'border border-emerald-400/20 bg-[#071a10]/85 text-emerald-200/75 hover:border-emerald-400/40 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {adminSection === 'receipts' ? (
            filteredReceiptCodes.length === 0 ? (
              <div className="rounded-2xl border border-emerald-400/20 bg-[#071a10]/60 p-10 text-center text-sm text-emerald-200/70">
                No payment receipt codes recorded yet.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredReceiptCodes.map((rc) => {
                  const isExpiredNow =
                    rc.status !== 'used' && rc.windowExpiresAt > 0 && Date.now() > rc.windowExpiresAt;
                  const isBusy = busyCodeId === rc.code;
                  return (
                    <div
                      key={rc.code}
                      className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 lg:flex-row lg:items-center ${
                        rc.status === 'used'
                          ? 'border-amber-500/40 bg-amber-950/20'
                          : rc.status === 'submitted'
                            ? 'border-emerald-400/35 bg-emerald-950/15'
                            : 'border-emerald-400/20 bg-[#071a10]/80'
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <code className="font-mono text-sm font-black tracking-wider text-emerald-200">
                            {rc.code}
                          </code>
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                              rc.status === 'used'
                                ? 'border border-amber-400/40 bg-amber-500/20 text-amber-200'
                                : rc.status === 'submitted'
                                  ? 'border border-emerald-400/40 bg-emerald-500/20 text-emerald-200'
                                  : isExpiredNow
                                    ? 'border border-emerald-400/25 bg-[#0b2417] text-emerald-300/70'
                                    : 'border border-teal-400/45 bg-teal-500/15 text-teal-200'
                            }`}
                          >
                            {rc.status === 'used'
                              ? 'USED (LOCKED)'
                              : isExpiredNow
                                ? 'WINDOW EXPIRED'
                                : rc.status}
                          </span>
                          <span className="rounded-md border border-emerald-400/20 bg-[#05110a]/85 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                            {rc.localTotalDisplay} ({rc.currencyCode})
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-emerald-100/85">
                          <span className="font-mono">{rc.email}</span>
                          <span className="text-emerald-400/50">•</span>
                          <span>Phone: {rc.phone || 'Not provided'}</span>
                          <span className="text-emerald-400/50">•</span>
                          <span>
                            {rc.countryName} ({rc.countryCode})
                          </span>
                        </div>
                        <div className="text-[11px] text-emerald-200/70">
                          Window expires:{' '}
                          <strong className="text-emerald-100">
                            {rc.windowExpiresAt ? formatReceiptDateTime(rc.windowExpiresAt) : '—'}
                          </strong>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {rc.status !== 'used' ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleSetReceiptStatus(rc, 'used')}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-3.5 py-2 text-xs font-extrabold text-white transition hover:brightness-110 disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Used (Anti-Reuse)
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleSetReceiptStatus(rc, 'submitted')}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/25 bg-[#0b2417] px-3 py-2 text-xs font-semibold text-emerald-100 hover:text-white disabled:opacity-50"
                          >
                            Reopen Code
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : null}

          {/* User Table / List */}
          {adminSection === 'users' && (loading ? (
            <div className="rounded-2xl border border-emerald-400/20 bg-[#071a10]/60 p-10 text-center text-sm text-emerald-200/70">
              Connecting to Firestore user directory...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="rounded-2xl border border-emerald-400/20 bg-[#071a10]/60 p-10 text-center text-sm text-emerald-200/70">
              {syncError ? 'Sign in as Admin to load user records.' : 'No matching users found.'}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredUsers.map((u) => {
                const proNow = isProActive(u);
                const daysLeft = getDaysRemaining(u.proExpiresAt);
                const isSelf = u.uid === currentUserUid;
                const isBusy = busyUid === u.uid;

                return (
                  <div
                    key={u.uid}
                    className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 transition lg:flex-row lg:items-center ${
                      u.isBanned
                        ? 'border-amber-500/45 bg-amber-950/20'
                        : proNow
                          ? 'border-emerald-400/40 bg-[#0b2417]/85 shadow-[0_0_24px_rgba(16,185,129,0.14)]'
                          : 'border-emerald-400/20 bg-[#071a10]/75'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-bold text-white">{u.displayName}</span>
                        {proNow ? (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                            <Crown className="h-3 w-3" />
                            PRO · {daysLeft}d left
                          </span>
                        ) : (
                          <span className="rounded-lg border border-emerald-400/20 bg-[#0b2417] px-2 py-0.5 text-[11px] font-semibold text-emerald-100">
                            FREE
                          </span>
                        )}
                        {u.isBanned && (
                          <span className="rounded-lg border border-amber-500/50 bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                            BANNED
                          </span>
                        )}
                        {isSelf && (
                          <span className="rounded-lg border border-emerald-400/45 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-200">
                            You (Admin)
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-emerald-200/70">
                        <span className="font-mono text-emerald-100">{u.email}</span>
                        <span className="text-emerald-400/50">•</span>
                        <span className="font-mono text-[11px] text-emerald-200/60">UID: {u.uid}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-emerald-200/70">
                        <span>
                          Method:{' '}
                          <strong className="text-emerald-100 uppercase">
                            {u.paymentMethod && u.paymentMethod !== 'none'
                              ? u.paymentMethod
                              : u.activationMethod || 'none'}
                          </strong>
                        </span>
                        {u.lastOrderId && (
                          <span>
                            Order:{' '}
                            <strong className="font-mono text-teal-300">{u.lastOrderId}</strong>
                          </span>
                        )}
                        {proNow && u.proExpiresAt && (
                          <span>
                            Expires:{' '}
                            <strong className="text-emerald-300">{formatShortDate(u.proExpiresAt)}</strong>
                          </span>
                        )}
                        {u.createdAt?.toMillis && (
                          <span>
                            Joined:{' '}
                            <strong className="text-emerald-100">
                              {formatShortDate(u.createdAt.toMillis())}
                            </strong>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleTogglePlan(u)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition disabled:opacity-50 ${
                          proNow
                            ? 'border border-emerald-400/25 bg-[#0b2417] text-emerald-100 hover:border-amber-400/50 hover:text-amber-200'
                            : 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-[0_0_16px_rgba(16,185,129,0.4)] hover:brightness-110'
                        }`}
                      >
                        <Crown className="h-3.5 w-3.5" />
                        {proNow ? 'Downgrade to Free' : 'Make Pro (30 Days)'}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy || isSelf}
                        onClick={() => void handleToggleBan(u)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                          u.isBanned
                            ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                            : 'border-amber-500/40 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20'
                        }`}
                      >
                        {u.isBanned ? (
                          <>
                            <UserCheck className="h-3.5 w-3.5" />
                            Unban
                          </>
                        ) : (
                          <>
                            <Ban className="h-3.5 w-3.5" />
                            Ban User
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy || isSelf}
                        onClick={() => setConfirmDeleteUser(u)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-orange-500/40 bg-orange-500/10 px-3 py-2 text-xs font-semibold text-orange-300 transition hover:bg-orange-500/25 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* In-App Delete Confirmation Modal */}
      {confirmDeleteUser && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-[#040f09]/88 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-amber-500/45 bg-[#071a10] p-6 shadow-[0_0_40px_rgba(245,158,11,0.22)]">
            <div className="flex items-center gap-3 text-amber-300">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-amber-500/40 bg-amber-500/15">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Remove User Account?</h3>
                <p className="text-xs text-emerald-200/70">This deletes their Firestore record and revokes access.</p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-emerald-400/20 bg-[#0b2417]/85 p-3 text-xs text-emerald-100">
              <p className="font-semibold text-white">{confirmDeleteUser.displayName}</p>
              <p className="font-mono text-emerald-200/70">{confirmDeleteUser.email}</p>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteUser(null)}
                className="flex-1 rounded-xl border border-emerald-400/20 bg-[#0b2417] px-4 py-2.5 text-xs font-semibold text-emerald-100 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                className="flex-1 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white shadow-[0_0_20px_rgba(217,119,6,0.45)] hover:bg-amber-500"
              >
                Yes, Remove User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
