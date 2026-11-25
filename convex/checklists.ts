import { v } from "convex/values";
import {
  mutation,
  query,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";
import { DEFAULT_ADMIN_DISCORD_ID, getDiscordAccount } from "./access";
import { checklistRoleValidator } from "./schema";

const choiceValidator = v.union(
  v.literal("WANT"),
  v.literal("OKAY"),
  v.literal("AVOID"),
  v.null(),
);

async function requireRole(
  ctx: QueryCtx | MutationCtx,
  role: "TESTER" | "ROSTER" | "ASTRIX_ROSTER",
) {
  const account = await getDiscordAccount(ctx);
  if (!account) throw new Error("Sign in to view this checklist");
  if (account.discordId === DEFAULT_ADMIN_DISCORD_ID) {
    if (role !== "TESTER") {
      throw new Error("Admins currently have access to TESTER only");
    }
    return account;
  }

  if (role === "TESTER") {
    const staffAssignment = await ctx.db
      .query("roleAssignments")
      .withIndex("by_discordId_role", (q) =>
        q.eq("discordId", account.discordId).eq("role", "STAFF"),
      )
      .unique();
    if (staffAssignment) return account;
  }

  const assignment = await ctx.db
    .query("roleAssignments")
    .withIndex("by_discordId_role", (q) =>
      q.eq("discordId", account.discordId).eq("role", role),
    )
    .unique();
  if (!assignment) throw new Error("This checklist requires the matching role");
  return account;
}

export const list = query({
  args: { role: checklistRoleValidator },
  handler: async (ctx, { role }) => {
    const account = await requireRole(ctx, role);
    const [assignments, preferences] = await Promise.all([
      ctx.db
        .query("roleAssignments")
        .withIndex("by_role", (q) => q.eq("role", role))
        .collect(),
      ctx.db
        .query("teamPreferences")
        .withIndex("by_from_role", (q) =>
          q.eq("fromDiscordId", account.discordId).eq("role", role),
        )
        .collect(),
    ]);
    const choices = new Map(
      preferences.map(({ toDiscordId, choice }) => [toDiscordId, choice]),
    );
    const others = assignments.filter(
      ({ discordId }) => discordId !== account.discordId,
    );
    const people = await Promise.all(
      others.map(async ({ discordId }) => {
        const profile = await ctx.db
          .query("profiles")
          .withIndex("by_discordId", (q) => q.eq("discordId", discordId))
          .unique();
        return {
          discordId,
          name: profile?.name ?? `Discord user ${discordId}`,
          minecraftUsername: profile?.minecraftUsername ?? null,
          choice: choices.get(discordId) ?? null,
        };
      }),
    );
    people.sort(
      (a, b) =>
        a.name.localeCompare(b.name) || a.discordId.localeCompare(b.discordId),
    );
    return people;
  },
});

export const setChoice = mutation({
  args: {
    role: checklistRoleValidator,
    toDiscordId: v.string(),
    choice: choiceValidator,
  },
  handler: async (ctx, { role, toDiscordId, choice }) => {
    const account = await requireRole(ctx, role);
    if (toDiscordId === account.discordId) {
      throw new Error("You cannot choose yourself");
    }
    const targetHasRole = await ctx.db
      .query("roleAssignments")
      .withIndex("by_discordId_role", (q) =>
        q.eq("discordId", toDiscordId).eq("role", role),
      )
      .unique();
    if (!targetHasRole)
      throw new Error("This person is not on that role's list");

    const existing = await ctx.db
      .query("teamPreferences")
      .withIndex("by_from_role_to", (q) =>
        q
          .eq("fromDiscordId", account.discordId)
          .eq("role", role)
          .eq("toDiscordId", toDiscordId),
      )
      .unique();
    if (choice === null) {
      if (existing) await ctx.db.delete(existing._id);
    } else if (existing) {
      await ctx.db.patch(existing._id, { choice });
    } else {
      await ctx.db.insert("teamPreferences", {
        role,
        fromDiscordId: account.discordId,
        toDiscordId,
        choice,
      });
    }
  },
});
