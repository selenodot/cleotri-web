"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { getChecklistRoles, type ChecklistRole } from "~/lib/checklist-roles";

type Choice = "WANT" | "OKAY" | "AVOID";

const choices: Array<{ value: Choice; label: string }> = [
  { value: "WANT", label: "I want to team with this person" },
  { value: "OKAY", label: "I'm okay with teaming with this person" },
  { value: "AVOID", label: "I do not want to team with this person" },
];

export function Checklist({ initialRoles }: { initialRoles: ChecklistRole[] }) {
  const viewer = useQuery(api.roles.viewer);
  const availableRoles =
    viewer === undefined
      ? initialRoles
      : getChecklistRoles(viewer?.roles ?? [], viewer?.isAdmin ?? false);
  const [selectedRole, setSelectedRole] = useState<ChecklistRole>(
    initialRoles[0] ?? "TESTER",
  );
  const activeRole = availableRoles.includes(selectedRole)
    ? selectedRole
    : availableRoles[0];
  const people = useQuery(
    api.checklists.list,
    activeRole ? { role: activeRole } : "skip",
  );
  const setChoice = useMutation(api.checklists.setChoice);
  const [pendingId, setPendingId] = useState("");
  const [error, setError] = useState("");

  async function choose(toDiscordId: string, choice: Choice | null) {
    if (!activeRole) return;
    setPendingId(toDiscordId);
    setError("");
    try {
      await setChoice({ role: activeRole, toDiscordId, choice });
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not save choice",
      );
    } finally {
      setPendingId("");
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 text-violet-50 sm:px-6">
      <h1 className="text-3xl font-semibold">Team checklist</h1>
      <p className="mt-2 max-w-2xl text-violet-200">
        Choose how you feel about teaming with people.
      </p>

      {availableRoles.length === 0 ? (
        <p className="mt-8 rounded-lg border border-violet-800 bg-[#21192f] p-5 text-violet-200">
          You need a TESTER, ROSTER, or ASTRIX_ROSTER role to use a checklist.
        </p>
      ) : (
        <>
          <nav
            aria-label="Role checklists"
            className="mt-8 flex flex-wrap gap-2"
          >
            {availableRoles.map((role) => (
              <button
                key={role}
                type="button"
                aria-pressed={activeRole === role}
                onClick={() => {
                  setSelectedRole(role);
                  setError("");
                }}
                className={`rounded px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
                  activeRole === role
                    ? "bg-violet-600 text-white"
                    : "border border-violet-700 bg-[#21192f] text-violet-200 hover:bg-violet-700/40"
                }`}
              >
                {role}
              </button>
            ))}
          </nav>
          {error && (
            <p role="alert" className="mt-5 text-sm text-red-300">
              {error}
            </p>
          )}
          {people === undefined ? (
            <p className="mt-8 text-violet-200">Loading checklist…</p>
          ) : people.length === 0 ? (
            <p className="mt-8 rounded-lg border border-violet-800 bg-[#21192f] p-5 text-violet-200">
              No other people have the {activeRole} role yet.
            </p>
          ) : (
            <div className="mt-8 space-y-4">
              {people.map((person) => (
                <fieldset
                  key={person.discordId}
                  className="rounded-lg border border-violet-800 bg-[#21192f] p-5"
                >
                  <legend className="sr-only">
                    Team preference for {person.name}
                  </legend>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-lg font-semibold break-all">
                      {person.name}
                    </h2>
                    {person.minecraftUsername && (
                      <span className="text-sm text-violet-300">
                        Minecraft: {person.minecraftUsername}
                      </span>
                    )}
                  </div>
                  <div className="mt-4 grid gap-2 md:grid-cols-3">
                    {choices.map(({ value, label }) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={person.choice === value}
                        disabled={!!pendingId}
                        onClick={() => void choose(person.discordId, value)}
                        className={`min-h-12 rounded border px-3 py-2 text-left text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 disabled:opacity-50 ${
                          person.choice === value
                            ? "border-violet-400 bg-violet-600 text-white"
                            : "border-violet-700 text-violet-200 hover:bg-violet-700/40"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {person.choice && (
                    <button
                      type="button"
                      disabled={!!pendingId}
                      onClick={() => void choose(person.discordId, null)}
                      className="mt-3 rounded px-2 py-1 text-xs text-violet-300 hover:text-violet-50 focus-visible:outline-2 focus-visible:outline-violet-400 disabled:opacity-50"
                    >
                      Clear choice
                    </button>
                  )}
                </fieldset>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
