import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { getDiscordAccount } from "./access";

export const syncCurrentUser = mutation({
  args: {},
  handler: async (ctx) => {
    const account = await getDiscordAccount(ctx);
    if (!account) throw new Error("Sign in to update your profile");

    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_discordId", (q) => q.eq("discordId", account.discordId))
      .unique();
    const image = account.user.image ?? undefined;

    if (!existing) {
      await ctx.db.insert("profiles", {
        discordId: account.discordId,
        name: account.user.name,
        image,
      });
    } else if (
      existing.name !== account.user.name ||
      existing.image !== image
    ) {
      await ctx.db.patch(existing._id, { name: account.user.name, image });
    }
  },
});

export const setMinecraftUsername = mutation({
  args: { username: v.string() },
  handler: async (ctx, { username }) => {
    const account = await getDiscordAccount(ctx);
    if (!account) throw new Error("Sign in to update your profile");

    const trimmed = username.trim();
    if (trimmed && !/^[A-Za-z0-9_]{3,16}$/.test(trimmed)) {
      throw new Error(
        "Use a Java username with 3–16 letters, numbers, or underscores",
      );
    }

    const lower = trimmed.toLowerCase();
    if (lower) {
      const owner = await ctx.db
        .query("profiles")
        .withIndex("by_minecraftUsernameLower", (q) =>
          q.eq("minecraftUsernameLower", lower),
        )
        .unique();
      if (owner && owner.discordId !== account.discordId) {
        throw new Error(
          "That Minecraft username is already linked to another account",
        );
      }
    }

    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_discordId", (q) => q.eq("discordId", account.discordId))
      .unique();
    const fields = {
      name: account.user.name,
      image: account.user.image ?? undefined,
      minecraftUsername: trimmed || undefined,
      minecraftUsernameLower: lower || undefined,
    };

    if (existing) {
      await ctx.db.patch(existing._id, fields);
    } else {
      await ctx.db.insert("profiles", {
        discordId: account.discordId,
        ...fields,
      });
    }
  },
});
