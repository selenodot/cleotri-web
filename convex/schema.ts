import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const roleValidator = v.union(
  v.literal("TESTER"),
  v.literal("ROSTER"),
  v.literal("ASTRIX_ROSTER"),
  v.literal("STAFF"),
);

export const checklistRoleValidator = v.union(
  v.literal("TESTER"),
  v.literal("ROSTER"),
  v.literal("ASTRIX_ROSTER"),
);

export const whitelistValidator = checklistRoleValidator;

export default defineSchema({
  roleAssignments: defineTable({
    discordId: v.string(),
    role: roleValidator,
  })
    .index("by_discordId", ["discordId"])
    .index("by_discordId_role", ["discordId", "role"])
    .index("by_role", ["role"]),
  teamPreferences: defineTable({
    role: checklistRoleValidator,
    fromDiscordId: v.string(),
    toDiscordId: v.string(),
    choice: v.union(v.literal("WANT"), v.literal("OKAY"), v.literal("AVOID")),
  })
    .index("by_from_role", ["fromDiscordId", "role"])
    .index("by_from_role_to", ["fromDiscordId", "role", "toDiscordId"])
    .index("by_role_choice", ["role", "choice"]),
  profiles: defineTable({
    discordId: v.string(),
    name: v.string(),
    image: v.optional(v.string()),
    minecraftUsername: v.optional(v.string()),
    minecraftUsernameLower: v.optional(v.string()),
  })
    .index("by_discordId", ["discordId"])
    .index("by_minecraftUsernameLower", ["minecraftUsernameLower"]),
  whitelistMemberships: defineTable({
    discordId: v.string(),
    whitelist: whitelistValidator,
  })
    .index("by_discordId", ["discordId"])
    .index("by_whitelist", ["whitelist"])
    .index("by_discordId_whitelist", ["discordId", "whitelist"]),
  apiKeys: defineTable({
    label: v.string(),
    keyHash: v.string(),
    prefix: v.string(),
    createdByDiscordId: v.string(),
    createdAt: v.number(),
    revokedAt: v.optional(v.number()),
  }).index("by_keyHash", ["keyHash"]),
});
