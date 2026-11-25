import { v } from "convex/values";
import { internalQuery } from "./_generated/server";
import { whitelistValidator } from "./schema";

export const readForApiKey = internalQuery({
  args: { keyHash: v.string(), whitelist: whitelistValidator },
  handler: async (ctx, { keyHash, whitelist }) => {
    const key = await ctx.db
      .query("apiKeys")
      .withIndex("by_keyHash", (q) => q.eq("keyHash", keyHash))
      .unique();
    if (!key || key.revokedAt) return null;

    const memberships = await ctx.db
      .query("whitelistMemberships")
      .withIndex("by_whitelist", (q) => q.eq("whitelist", whitelist))
      .collect();
    const members = await Promise.all(
      memberships.map(async ({ discordId }) => {
        const profile = await ctx.db
          .query("profiles")
          .withIndex("by_discordId", (q) => q.eq("discordId", discordId))
          .unique();
        return {
          discordId,
          name: profile?.name ?? null,
          minecraftUsername: profile?.minecraftUsername ?? null,
        };
      }),
    );
    members.sort((a, b) => a.discordId.localeCompare(b.discordId));

    return {
      whitelist,
      members,
      minecraftUsernames: members.flatMap(({ minecraftUsername }) =>
        minecraftUsername ? [minecraftUsername] : [],
      ),
    };
  },
});
