import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  DEFAULT_ADMIN_DISCORD_ID,
  getDiscordAccount,
  requireAdmin,
} from "./access";
import { roleValidator, whitelistValidator } from "./schema";

export const viewer = query({
  args: {},
  handler: async (ctx) => {
    const account = await getDiscordAccount(ctx);
    if (!account) return null;

    const assignments = await ctx.db
      .query("roleAssignments")
      .withIndex("by_discordId", (q) => q.eq("discordId", account.discordId))
      .collect();
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_discordId", (q) => q.eq("discordId", account.discordId))
      .unique();
    const roles = assignments.map(({ role }) => role);
    const isAdmin = account.discordId === DEFAULT_ADMIN_DISCORD_ID;

    return {
      name: account.user.name,
      image: account.user.image ?? null,
      discordId: account.discordId,
      role: isAdmin ? "ADMIN" : (roles[0] ?? null),
      roles,
      isAdmin,
      minecraftUsername: profile?.minecraftUsername ?? null,
    };
  },
});

export const adminList = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const [profiles, assignments, memberships] = await Promise.all([
      ctx.db.query("profiles").collect(),
      ctx.db.query("roleAssignments").collect(),
      ctx.db.query("whitelistMemberships").collect(),
    ]);

    const people = new Map<
      string,
      {
        discordId: string;
        name: string;
        minecraftUsername: string | null;
        roles: Array<"TESTER" | "ROSTER" | "ASTRIX_ROSTER" | "STAFF">;
        whitelists: Array<"TESTER" | "ROSTER" | "ASTRIX_ROSTER">;
      }
    >();

    function person(discordId: string) {
      let entry = people.get(discordId);
      if (!entry) {
        entry = {
          discordId,
          name: "Unknown account",
          minecraftUsername: null,
          roles: [],
          whitelists: [],
        };
        people.set(discordId, entry);
      }
      return entry;
    }

    for (const profile of profiles) {
      const entry = person(profile.discordId);
      entry.name = profile.name;
      entry.minecraftUsername = profile.minecraftUsername ?? null;
    }
    for (const assignment of assignments) {
      person(assignment.discordId).roles.push(assignment.role);
    }
    for (const membership of memberships) {
      person(membership.discordId).whitelists.push(membership.whitelist);
    }

    return Array.from(people.values()).sort(
      (a, b) =>
        a.name.localeCompare(b.name) || a.discordId.localeCompare(b.discordId),
    );
  },
});

export const setRole = mutation({
  args: {
    discordId: v.string(),
    role: roleValidator,
    enabled: v.boolean(),
  },
  handler: async (ctx, { discordId, role, enabled }) => {
    await requireAdmin(ctx);
    if (!/^\d{17,20}$/.test(discordId)) {
      throw new Error("Enter a valid Discord user ID");
    }

    const existing = await ctx.db
      .query("roleAssignments")
      .withIndex("by_discordId_role", (q) =>
        q.eq("discordId", discordId).eq("role", role),
      )
      .unique();

    if (enabled && !existing) {
      await ctx.db.insert("roleAssignments", { discordId, role });
    } else if (!enabled && existing) {
      await ctx.db.delete(existing._id);
    }
  },
});

export const setWhitelist = mutation({
  args: {
    discordId: v.string(),
    whitelist: whitelistValidator,
    enabled: v.boolean(),
  },
  handler: async (ctx, { discordId, whitelist, enabled }) => {
    await requireAdmin(ctx);
    if (!/^\d{17,20}$/.test(discordId)) {
      throw new Error("Enter a valid Discord user ID");
    }

    const existing = await ctx.db
      .query("whitelistMemberships")
      .withIndex("by_discordId_whitelist", (q) =>
        q.eq("discordId", discordId).eq("whitelist", whitelist),
      )
      .unique();

    if (enabled && !existing) {
      await ctx.db.insert("whitelistMemberships", { discordId, whitelist });
    } else if (!enabled && existing) {
      await ctx.db.delete(existing._id);
    }
  },
});
