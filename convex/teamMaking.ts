import { v } from "convex/values";
import { query } from "./_generated/server";
import { requireAdmin } from "./access";

const rosterValidator = v.union(
  v.literal("TESTER"),
  v.literal("ROSTER"),
  v.literal("ASTRIX_ROSTER"),
);

export const overview = query({
  args: { roster: rosterValidator },
  handler: async (ctx, { roster }) => {
    await requireAdmin(ctx);

    const [assignments, avoidChoices] = await Promise.all([
      ctx.db
        .query("roleAssignments")
        .withIndex("by_role", (q) => q.eq("role", roster))
        .collect(),
      ctx.db
        .query("teamPreferences")
        .withIndex("by_role_choice", (q) =>
          q.eq("role", roster).eq("choice", "AVOID"),
        )
        .collect(),
    ]);

    const memberIds = new Set(assignments.map(({ discordId }) => discordId));
    const people = await Promise.all(
      assignments.map(async ({ discordId }) => {
        const profile = await ctx.db
          .query("profiles")
          .withIndex("by_discordId", (q) => q.eq("discordId", discordId))
          .unique();
        return {
          discordId,
          name: profile?.name ?? `Discord user ${discordId}`,
          minecraftUsername: profile?.minecraftUsername ?? null,
        };
      }),
    );
    people.sort(
      (a, b) =>
        a.name.localeCompare(b.name) || a.discordId.localeCompare(b.discordId),
    );

    const avoids = avoidChoices
      .filter(
        ({ fromDiscordId, toDiscordId }) =>
          fromDiscordId !== toDiscordId &&
          memberIds.has(fromDiscordId) &&
          memberIds.has(toDiscordId),
      )
      .map(({ fromDiscordId, toDiscordId }) => ({
        fromDiscordId,
        toDiscordId,
      }));

    return { people, avoids };
  },
});
