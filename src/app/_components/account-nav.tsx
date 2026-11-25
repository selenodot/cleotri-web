"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { authClient } from "~/lib/auth-client";
import { getChecklistRoles } from "~/lib/checklist-roles";

const accountAuth = authClient as unknown as {
  useSession: () => {
    data: { user: { image?: string | null } } | null;
  };
  signIn: {
    social: (args: {
      provider: "discord";
      callbackURL: string;
    }) => Promise<unknown>;
  };
  signOut: () => Promise<{ error?: { message?: string } | null }>;
};

export function AccountNav() {
  const viewer = useQuery(api.roles.viewer);
  const syncCurrentUser = useMutation(api.profiles.syncCurrentUser);
  const { data: session } = accountAuth.useSession();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const syncedProfile = useRef("");

  useEffect(() => {
    if (!viewer) return;
    const fingerprint = `${viewer.discordId}:${viewer.name}:${viewer.image ?? ""}`;
    if (syncedProfile.current === fingerprint) return;
    syncedProfile.current = fingerprint;
    void syncCurrentUser({}).catch(() => {
      syncedProfile.current = "";
    });
  }, [viewer, syncCurrentUser]);

  useEffect(() => {
    if (!open) return;

    function closeOnOutsideClick(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  async function signIn() {
    await accountAuth.signIn.social({ provider: "discord", callbackURL: "/" });
  }

  async function signOut() {
    setError("");
    try {
      const result = await accountAuth.signOut();
      if (result.error) throw new Error(result.error.message);
      window.location.href = "/";
    } catch {
      setError("Could not log out. Try again.");
    }
  }

  const roleLabel = viewer
    ? [viewer.isAdmin ? "Admin" : null, ...viewer.roles]
        .filter(Boolean)
        .join(", ") || "No role"
    : "";

  const defaultAvatar = viewer
    ? `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(viewer.discordId) >> 22n) % 6n)}.png`
    : "";
  const avatarUrl = viewer?.image ?? session?.user.image ?? defaultAvatar;

  return (
    <nav
      aria-label="Main navigation"
      className="flex min-w-0 items-center gap-2 text-sm font-medium sm:gap-4"
    >
      {viewer === undefined ? null : viewer ? (
        <div ref={menuRef} className="relative min-w-0">
          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="flex max-w-48 min-w-0 items-center gap-2 rounded px-2 py-1 text-left hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:max-w-64"
          >
            <Image
              src={avatarUrl}
              alt=""
              width={32}
              height={32}
              unoptimized
              className="h-8 w-8 shrink-0 rounded-full object-cover"
            />
            <span className="min-w-0">
              <span className="block truncate font-semibold">
                {viewer.name}
              </span>
              <span className="block text-xs text-violet-200">{roleLabel}</span>
            </span>
          </button>
          {open && (
            <div className="absolute right-0 z-50 mt-2 w-48 rounded-md border border-violet-700 bg-[#21192f] p-1 text-violet-50 shadow-xl">
              {getChecklistRoles(viewer.roles, viewer.isAdmin).length > 0 && (
                <Link
                  href="/checklist"
                  onClick={() => setOpen(false)}
                  className="block rounded px-3 py-2 hover:bg-violet-700/50 focus-visible:outline-2 focus-visible:outline-violet-400"
                >
                  Checklist
                </Link>
              )}
              <Link
                href="/settings"
                onClick={() => setOpen(false)}
                className="block rounded px-3 py-2 hover:bg-violet-700/50 focus-visible:outline-2 focus-visible:outline-violet-400"
              >
                Settings
              </Link>
              {viewer.isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setOpen(false)}
                  className="block rounded px-3 py-2 hover:bg-violet-700/50 focus-visible:outline-2 focus-visible:outline-violet-400"
                >
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={signOut}
                className="block w-full rounded px-3 py-2 text-left hover:bg-violet-700/50 focus-visible:outline-2 focus-visible:outline-violet-400"
              >
                Log out
              </button>
              {error && (
                <p role="alert" className="px-3 py-2 text-xs text-red-300">
                  {error}
                </p>
              )}
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={signIn}
          className="rounded px-2 py-2 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Log in with Discord
        </button>
      )}
    </nav>
  );
}
