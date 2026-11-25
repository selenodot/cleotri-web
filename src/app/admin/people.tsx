"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

const roleOptions = ["TESTER", "ROSTER", "ASTRIX_ROSTER", "STAFF"] as const;
const whitelistOptions = ["TESTER", "ROSTER", "ASTRIX_ROSTER"] as const;
type RoleOption = (typeof roleOptions)[number];

export function AdminPeople() {
  const people = useQuery(api.roles.adminList);
  const setRole = useMutation(api.roles.setRole);
  const setWhitelist = useMutation(api.roles.setWhitelist);
  const [search, setSearch] = useState("");
  const [manualId, setManualId] = useState("");
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");

  function showDiscordId(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = search.trim();
    if (!/^\d{17,20}$/.test(id)) {
      setError("Enter a Discord user ID with 17–20 digits");
      return;
    }
    setError("");
    setManualId(id);
  }

  async function toggle(
    discordId: string,
    kind: "role" | "whitelist",
    value: RoleOption,
    enabled: boolean,
  ) {
    const key = `${discordId}:${kind}:${value}`;
    setPending(key);
    setError("");
    try {
      if (kind === "role") {
        await setRole({ discordId, role: value, enabled });
      } else if (value !== "STAFF") {
        await setWhitelist({ discordId, whitelist: value, enabled });
      }
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not update access",
      );
    } finally {
      setPending("");
    }
  }

  const rows = [...(people ?? [])];
  if (manualId && !rows.some(({ discordId }) => discordId === manualId)) {
    rows.unshift({
      discordId: manualId,
      name: "Unknown account",
      minecraftUsername: null,
      roles: [],
      whitelists: [],
    });
  }
  const filtered = rows.filter((person) => {
    const term = search.trim().toLowerCase();
    return (
      !term ||
      person.name.toLowerCase().includes(term) ||
      person.discordId.includes(term) ||
      person.minecraftUsername?.toLowerCase().includes(term)
    );
  });

  return (
    <section aria-labelledby="people-heading" className="mt-10">
      <h2 id="people-heading" className="text-xl font-semibold">
        People
      </h2>
      <p className="mt-2 text-sm text-violet-200">
        Assign roles and whitelist membership separately. People appear here
        after signing in; you can also use a Discord ID before their first
        visit.
      </p>
      <form onSubmit={showDiscordId} className="mt-5 flex gap-2">
        <label className="min-w-0 flex-1">
          <span className="sr-only">
            Search people or enter a Discord user ID
          </span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, Minecraft name, or Discord ID"
            className="w-full rounded border border-violet-700 bg-[#21192f] px-3 py-2 text-violet-50 placeholder:text-violet-400 focus-visible:outline-2 focus-visible:outline-violet-400"
          />
        </label>
        <button
          type="submit"
          className="rounded bg-violet-700 px-4 py-2 font-medium text-white hover:bg-violet-600"
        >
          Use ID
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-300">
          {error}
        </p>
      )}
      {people === undefined ? (
        <p className="mt-5 text-violet-200">Loading people…</p>
      ) : filtered.length === 0 ? (
        <p className="mt-5 text-violet-200">No matching people.</p>
      ) : (
        <div className="mt-5 space-y-4">
          {filtered.map((person) => (
            <article
              key={person.discordId}
              className="rounded-lg border border-violet-800 bg-[#21192f] p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="min-w-0 text-lg font-semibold break-all">
                  {person.name}
                </h3>
                <span className="font-mono text-xs break-all text-violet-300">
                  {person.discordId}
                </span>
              </div>
              <p className="mt-1 text-sm text-violet-200">
                Minecraft: {person.minecraftUsername ?? "Not set"}
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {(["role", "whitelist"] as const).map((kind) => (
                  <fieldset key={kind}>
                    <legend className="mb-2 text-sm font-semibold">
                      {kind === "role" ? "Roles" : "Whitelists"}
                    </legend>
                    <div className="flex flex-wrap gap-2">
                      {(kind === "role" ? roleOptions : whitelistOptions).map(
                        (value) => {
                          const enabled =
                            kind === "role"
                              ? person.roles.includes(value)
                              : person.whitelists.some(
                                  (entry) => entry === value,
                                );
                          const key = `${person.discordId}:${kind}:${value}`;
                          return (
                            <button
                              key={value}
                              type="button"
                              aria-pressed={enabled}
                              disabled={!!pending}
                              onClick={() =>
                                void toggle(
                                  person.discordId,
                                  kind,
                                  value,
                                  !enabled,
                                )
                              }
                              className={`rounded border px-3 py-1.5 text-xs font-medium disabled:opacity-50 ${
                                enabled
                                  ? "border-violet-400 bg-violet-600 text-white"
                                  : "border-violet-700 text-violet-200 hover:bg-violet-700/40"
                              }`}
                              aria-label={`${enabled ? "Remove" : "Assign"} ${value} ${kind} ${enabled ? "from" : "to"} ${person.name}`}
                            >
                              {pending === key ? "Saving…" : value}
                            </button>
                          );
                        },
                      )}
                    </div>
                  </fieldset>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
