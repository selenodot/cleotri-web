"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";

type Roster = "TESTER" | "ROSTER" | "ASTRIX_ROSTER";

export function TeamMaker() {
  const [roster, setRoster] = useState<Roster>("ROSTER");
  const [selectedIds, setSelectedIds] = useState<string[]>(["", "", "", ""]);
  const data = useQuery(api.teamMaking.overview, { roster });
  const peopleById = new Map(
    (data?.people ?? []).map((person) => [person.discordId, person]),
  );
  const validIds = selectedIds.map((id) => (peopleById.has(id) ? id : ""));
  const selectedSet = new Set(validIds.filter(Boolean));

  const conflictMap = new Map<
    string,
    { firstId: string; secondId: string; avoids: string[] }
  >();
  for (const choice of data?.avoids ?? []) {
    if (
      !selectedSet.has(choice.fromDiscordId) ||
      !selectedSet.has(choice.toDiscordId)
    ) {
      continue;
    }
    const [firstId, secondId] = [
      choice.fromDiscordId,
      choice.toDiscordId,
    ].sort();
    if (!firstId || !secondId) continue;
    const pairKey = `${firstId}:${secondId}`;
    let pair = conflictMap.get(pairKey);
    if (!pair) {
      pair = { firstId, secondId, avoids: [] };
      conflictMap.set(pairKey, pair);
    }
    pair.avoids.push(choice.fromDiscordId);
  }
  const conflicts = Array.from(conflictMap.values());
  const conflictedIds = new Set(
    conflicts.flatMap(({ firstId, secondId }) => [firstId, secondId]),
  );
  const personName = (id: string) => peopleById.get(id)?.name ?? id;

  function selectMember(slot: number, discordId: string) {
    setSelectedIds((current) =>
      current.map((selectedId, index) =>
        index === slot ? discordId : selectedId,
      ),
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 text-violet-50 sm:px-6">
      <Link
        href="/admin"
        className="text-sm text-violet-300 underline-offset-4 hover:text-white hover:underline"
      >
        Back to Admin
      </Link>
      <h1 className="mt-5 text-3xl font-semibold">Team Making</h1>
      <p className="mt-2 max-w-2xl text-violet-200">
        Pick four people from one group. A pair is flagged if either person
        chose not to team with the other on the matching checklist. Unanswered
        choices are unknown.
      </p>

      <div
        role="group"
        aria-label="Team group"
        className="mt-8 flex flex-wrap gap-2"
      >
        {(["TESTER", "ROSTER", "ASTRIX_ROSTER"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={roster === option}
            onClick={() => {
              setRoster(option);
              setSelectedIds(["", "", "", ""]);
            }}
            className={`rounded px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
              roster === option
                ? "bg-violet-600 text-white"
                : "border border-violet-700 bg-[#21192f] text-violet-200 hover:bg-violet-700/40"
            }`}
          >
            {option === "TESTER" ? "TESTING" : option}
          </button>
        ))}
      </div>

      {data === undefined ? (
        <p className="mt-8 text-violet-200">Loading group...</p>
      ) : (
        <>
          {data.people.length < 4 && (
            <p className="mt-6 rounded border border-violet-700 bg-[#21192f] p-4 text-sm text-violet-200">
              This group needs at least four members to make a full team.
            </p>
          )}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[0, 1, 2, 3].map((slot) => {
              const id = validIds[slot] ?? "";
              const person = peopleById.get(id);
              const conflicted = conflictedIds.has(id);
              return (
                <div
                  key={slot}
                  className={`rounded-lg border bg-[#21192f] p-4 ${
                    conflicted ? "border-red-400" : "border-violet-800"
                  }`}
                >
                  <label
                    htmlFor={`team-member-${slot}`}
                    className="text-sm font-semibold"
                  >
                    Player {slot + 1}
                  </label>
                  <select
                    id={`team-member-${slot}`}
                    value={id}
                    onChange={(event) => selectMember(slot, event.target.value)}
                    className="mt-2 w-full rounded border border-violet-700 bg-[#100d1a] px-3 py-2 text-violet-50 focus-visible:outline-2 focus-visible:outline-violet-400"
                  >
                    <option value="">Choose a player</option>
                    {data.people.map((candidate) => (
                      <option
                        key={candidate.discordId}
                        value={candidate.discordId}
                        disabled={validIds.some(
                          (selected, index) =>
                            index !== slot && selected === candidate.discordId,
                        )}
                      >
                        {candidate.name}
                        {candidate.minecraftUsername
                          ? ` - ${candidate.minecraftUsername}`
                          : ""}
                      </option>
                    ))}
                  </select>
                  {person && (
                    <p className="mt-3 text-sm text-violet-200">
                      {person.minecraftUsername
                        ? `Minecraft: ${person.minecraftUsername}`
                        : "Minecraft username not set"}
                    </p>
                  )}
                  {conflicted && (
                    <p className="mt-2 text-sm font-semibold text-red-300">
                      Team conflict
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {conflicts.length > 0 ? (
            <section
              aria-labelledby="conflicts-heading"
              className="mt-8 rounded-lg border border-red-500 bg-red-950/30 p-5"
            >
              <h2
                id="conflicts-heading"
                className="text-lg font-semibold text-red-200"
              >
                {conflicts.length} conflicting{" "}
                {conflicts.length === 1 ? "pair" : "pairs"}
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-red-100">
                {conflicts.map((pair) => (
                  <li key={`${pair.firstId}:${pair.secondId}`}>
                    <strong>{peopleById.get(pair.firstId)?.name}</strong> and{" "}
                    <strong>{peopleById.get(pair.secondId)?.name}</strong>:{" "}
                    {pair.avoids
                      .map(
                        (id) =>
                          `${personName(id)} does not want to team with ${personName(id === pair.firstId ? pair.secondId : pair.firstId)}`,
                      )
                      .join("; ")}
                    .
                  </li>
                ))}
              </ul>
            </section>
          ) : selectedSet.size === 4 ? (
            <p className="mt-8 rounded-lg border border-emerald-700 bg-emerald-950/30 p-5 text-emerald-100">
              No recorded team conflicts among these four players.
            </p>
          ) : (
            <p className="mt-8 text-sm text-violet-300">
              Select four players to check the full team.
            </p>
          )}
        </>
      )}
    </main>
  );
}
