"use client";

import Link from "next/link";
import { AdminPeople } from "./people";
import { AdminApiKeys } from "./api-keys";

export function AdminPanel() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 text-violet-50 sm:px-6">
      <h1 className="text-3xl font-semibold">Admin</h1>
      <Link
        href="/admin/team-making"
        className="mt-8 block rounded-lg border border-violet-700 bg-[#21192f] p-5 hover:border-violet-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
      >
        <span className="block text-lg font-semibold">Team Making</span>
        <span className="mt-1 block text-sm text-violet-200">
          Build a team of four from TESTING, ROSTER, or ASTRIX_ROSTER and check
          conflicts.
        </span>
      </Link>
      <AdminPeople />
      <AdminApiKeys />
    </main>
  );
}
