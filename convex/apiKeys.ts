import { v } from "convex/values";
import { action, internalMutation, mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { requireAdmin } from "./access";
import { hashApiKey } from "./keyHash";

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const keys = await ctx.db.query("apiKeys").collect();
    return keys
      .map(({ _id, label, prefix, createdAt, revokedAt }) => ({
        id: _id,
        label,
        prefix,
        createdAt,
        revokedAt: revokedAt ?? null,
      }))
      .sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const generate = action({
  args: { label: v.string() },
  handler: async (ctx, { label }) => {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    const key = `clt_${Array.from(bytes, (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("")}`;
    const keyHash = await hashApiKey(key);

    await ctx.runMutation(internal.apiKeys.saveGenerated, {
      label,
      keyHash,
      prefix: key.slice(0, 12),
    });
    return key;
  },
});

export const saveGenerated = internalMutation({
  args: {
    label: v.string(),
    keyHash: v.string(),
    prefix: v.string(),
  },
  handler: async (ctx, { label, keyHash, prefix }) => {
    const admin = await requireAdmin(ctx);
    const cleaned = label.trim();
    if (!cleaned || cleaned.length > 80) {
      throw new Error("Name the API key using 1–80 characters");
    }

    await ctx.db.insert("apiKeys", {
      label: cleaned,
      keyHash,
      prefix,
      createdByDiscordId: admin.discordId,
      createdAt: Date.now(),
    });
  },
});

export const revoke = mutation({
  args: { id: v.id("apiKeys") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const key = await ctx.db.get(id);
    if (!key) throw new Error("API key not found");
    if (!key.revokedAt) await ctx.db.patch(id, { revokedAt: Date.now() });
  },
});
