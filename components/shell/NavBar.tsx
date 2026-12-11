"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { User } from "firebase/auth";
import { signInWithGoogle, signOutUser, useUser } from "@/lib/firebase";
import type { Role, UserProfile } from "@/lib/types";

const LINKS: { href: string; label: string; roles?: string[] }[] = [
  { href: "/", label: "Community" },
  { href: "/post/new", label: "Post a need", roles: ["rider"] },
  { href: "/inbox", label: "Inbox", roles: ["provider", "store_owner"] },
  { href: "/parts", label: "Parts" },
  { href: "/assistant", label: "AI Assistant" },
  { href: "/billing", label: "Billing", roles: ["provider", "store_owner"] },
];

const ROLE_LABEL: Record<Role, string> = {
  rider: "Rider",
  provider: "Mechanic",
  store_owner: "Store owner",
};

const linkStyle = (active: boolean) =>
  active
    ? "bg-orange-600/10 font-medium text-orange-700 dark:text-orange-400"
    : "text-foreground/70 hover:bg-black/5 dark:hover:bg-white/10";

const menuItemCls = "block w-full rounded-md px-2.5 py-1.5 text-left hover:bg-black/5 dark:hover:bg-white/10";

function AccountMenuContent({
  authUser,
  profile,
  onClose,
  onSwitchAccount,
  onSignOut,
}: {
  authUser: User;
  profile: UserProfile | null;
  onClose: () => void;
  onSwitchAccount: () => void;
  onSignOut: () => void;
}) {
  return (
    <div className="space-y-2 text-sm">
      {profile ? (
        <div className="px-2.5 py-1">
          <div className="truncate font-semibold">{profile.name}</div>
          {authUser.email ? <div className="truncate text-xs text-foreground/60">{authUser.email}</div> : null}
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-block rounded-full bg-orange-600/10 px-2 py-0.5 font-medium text-orange-700 dark:text-orange-400">
              {ROLE_LABEL[profile.role]}
            </span>
            {profile.city ? <span className="text-foreground/60">{profile.city}</span> : null}
          </div>
        </div>
      ) : authUser.email ? (
        <div className="px-2.5 py-1 text-xs text-foreground/60">
          <div className="truncate">{authUser.email}</div>
        </div>
      ) : null}

      <div className="border-t border-black/10 pt-1.5 dark:border-white/10">
        {profile ? (
          <>
            <Link href="/onboarding" onClick={onClose} className={menuItemCls}>
              Edit profile
            </Link>
            <Link href="/requests" onClick={onClose} className={menuItemCls}>
              My requests
            </Link>
            {profile.role === "provider" ? (
              <>
                <Link href={`/providers/${profile.uid}`} onClick={onClose} className={menuItemCls}>
                  My public profile
                </Link>
                <Link href="/jobs" onClick={onClose} className={menuItemCls}>
                  My jobs
                </Link>
                <Link href="/billing" onClick={onClose} className={menuItemCls}>
                  Billing
                </Link>
              </>
            ) : null}
            {profile.role === "store_owner" ? (
              <>
                <Link href={`/stores/${profile.uid}`} onClick={onClose} className={menuItemCls}>
                  My store
                </Link>
                <Link href="/billing" onClick={onClose} className={menuItemCls}>
                  Billing
                </Link>
              </>
            ) : null}
          </>
        ) : (
          <Link href="/onboarding" onClick={onClose} className={menuItemCls}>
            Finish setting up
          </Link>
        )}
      </div>

      <div className="border-t border-black/10 pt-1.5 dark:border-white/10">
        <button type="button" onClick={onSwitchAccount} className={menuItemCls}>
          Switch account
        </button>
        <button type="button" onClick={onSignOut} className={menuItemCls}>
          Sign out
        </button>
      </div>
    </div>
  );
}

// Below the `lg` breakpoint (1024px) the links move into a menu opened by the
// ☰ button, so every link stays reachable on phones and tablets.
export default function NavBar() {
  const { loading, authUser, profile } = useUser();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!accountOpen) return;
    function onMouseDown(e: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setAccountOpen(false);
    }
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [accountOpen]);

  const visible = LINKS.filter((l) => !l.roles || (profile && l.roles.includes(profile.role)));
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const close = () => setOpen(false);
  const closeAccount = () => setAccountOpen(false);
  const signIn = () => signInWithGoogle().catch((e) => alert(e.message));
  const switchAccount = async () => {
    setAccountOpen(false);
    setOpen(false);
    try {
      await signOutUser();
      await signInWithGoogle();
    } catch (e) {
      alert((e as Error).message);
    }
  };
  const handleSignOut = () => {
    setAccountOpen(false);
    setOpen(false);
    signOutUser();
  };

  const initialSource = profile?.name?.trim() || authUser?.displayName?.trim() || "";
  const initial = (initialSource[0] ?? "?").toUpperCase();

  return (
    <header className="sticky top-0 z-20 border-b border-black/10 bg-background/90 backdrop-blur dark:border-white/10">
      <nav className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
        <Link href="/" onClick={close} className="shrink-0 text-lg font-bold tracking-tight">
          Pit<span className="text-orange-600">Stop</span>
        </Link>

        {/* Desktop: links inline */}
        <div className="hidden flex-1 gap-1 text-sm lg:flex">
          {visible.map((l) => (
            <Link key={l.href} href={l.href} className={`whitespace-nowrap rounded-md px-3 py-1.5 ${linkStyle(isActive(l.href))}`}>
              {l.label}
            </Link>
          ))}
        </div>
        <div className="flex-1 lg:hidden" />

        {loading ? null : authUser ? (
          <div ref={accountRef} className="relative hidden lg:block">
            <button
              type="button"
              onClick={() => setAccountOpen((o) => !o)}
              aria-label="Account menu"
              aria-expanded={accountOpen}
              aria-haspopup="menu"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-600 text-sm font-semibold text-white hover:bg-orange-700"
            >
              {initial}
            </button>
            {accountOpen ? (
              <div className="absolute right-0 z-30 mt-2 w-64 rounded-lg border border-black/10 bg-background p-2 shadow-lg dark:border-white/15">
                <AccountMenuContent
                  authUser={authUser}
                  profile={profile}
                  onClose={closeAccount}
                  onSwitchAccount={switchAccount}
                  onSignOut={handleSignOut}
                />
              </div>
            ) : null}
          </div>
        ) : (
          <button
            onClick={signIn}
            className="shrink-0 rounded-md bg-orange-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-orange-700"
          >
            <span className="sm:hidden">Sign in</span>
            <span className="hidden sm:inline">Sign in with Google</span>
          </button>
        )}

        {/* Phones and tablets: menu button */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-black/15 hover:bg-black/5 lg:hidden dark:border-white/20 dark:hover:bg-white/10"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </nav>

      {open ? (
        <div id="mobile-menu" className="border-t border-black/10 lg:hidden dark:border-white/10">
          <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-3 text-sm">
            {visible.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={close}
                className={`rounded-md px-3 py-2.5 ${linkStyle(isActive(l.href))}`}
              >
                {l.label}
              </Link>
            ))}
            {authUser ? (
              <div className="mt-2 border-t border-black/10 pt-3 dark:border-white/10">
                <AccountMenuContent
                  authUser={authUser}
                  profile={profile}
                  onClose={close}
                  onSwitchAccount={switchAccount}
                  onSignOut={handleSignOut}
                />
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}
