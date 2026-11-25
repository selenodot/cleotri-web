import type { QueryCtx, MutationCtx } from "./_generated/server";
import { authComponent, createAuth } from "./auth";

export const DEFAULT_ADMIN_DISCORD_ID = "658132979285098557";

export async function getDiscordAccount(ctx: QueryCtx | MutationCtx) {
  const user = await authComponent.safeGetAuthUser(ctx);
  if (!user) return null;

  const { auth, headers } = await authComponent.getAuth(createAuth, ctx);
  const accountApi = auth.api as unknown as {
    listUserAccounts: (args: {
      headers: Headers;
    }) => Promise<Array<{ providerId: string; accountId: string }>>;
  };
  const accounts = await accountApi.listUserAccounts({ headers });
  const discord = accounts.find((account) => account.providerId === "discord");

  return discord ? { user, discordId: discord.accountId } : null;
}

export async function requireAdmin(ctx: QueryCtx | MutationCtx) {
  const account = await getDiscordAccount(ctx);
  if (account?.discordId !== DEFAULT_ADMIN_DISCORD_ID) {
    throw new Error("Admin access required");
  }
  return account;
}
