# Cleotri

## Discord login setup

This app uses Convex with Better Auth for Discord sign-in. The admin panel is at
`/admin` and is available only to the Discord account with ID
`658132979285098557`. Everyone else starts with no role. The admin can assign
roles by Discord user ID.

1. Create a Discord application in the [Discord Developer Portal](https://discord.com/developers/applications).
   Under **OAuth2 → Redirects**, add
   `http://localhost:3000/api/auth/callback/discord` exactly, then save changes.
   Use the same Discord application whose client ID is in Convex.
2. Set `SITE_URL` to `http://localhost:3000`, `DISCORD_CLIENT_ID` and
   `DISCORD_CLIENT_SECRET` to the application's credentials, and
   `BETTER_AUTH_SECRET` to a random 32-byte secret in the Convex deployment.
   Use the Convex dashboard or `npx convex env set NAME VALUE`.
3. Run `npx convex dev` to publish the Convex functions and generate bindings,
   then run `npm run dev` for Next.js. The existing `.env.local` must contain
   `CONVEX_DEPLOYMENT`, `NEXT_PUBLIC_CONVEX_URL`, and
   `NEXT_PUBLIC_CONVEX_SITE_URL` for that deployment.

For production, set `SITE_URL` to the public site origin and add
`<SITE_URL>/api/auth/callback/discord` as another Discord OAuth2 redirect.

## Roles, whitelists, and API keys

Admins can assign any combination of `TESTER`, `ROSTER`, `ASTRIX_ROSTER`, and
`STAFF` roles to a Discord user in the Admin panel. The three whitelists have the
same
names but independent membership. A role does not automatically add someone to
its whitelist. A signed-in user can set their Minecraft Java username in
Settings. This username is self-reported and does not verify account ownership.

Admins can generate and revoke API keys in the Admin panel. Copy a new key when
it is shown; only its SHA-256 hash is stored. A key reads all three whitelists:

```sh
curl -H "Authorization: Bearer <API_KEY>" \
  "https://<deployment>.convex.site/api/whitelists/ROSTER"
```

Replace `ROSTER` with `TESTER` or `ASTRIX_ROSTER` as needed. The response has
`members` with Discord IDs, display names, and Minecraft usernames (or `null`
if unset), plus a `minecraftUsernames` array containing only set usernames.
Missing, invalid, and revoked keys receive HTTP 401.

## Team checklist

People with a `TESTER`, `ROSTER`, or `ASTRIX_ROSTER` role see **Checklist** in
their account dropdown. Admins see only the TESTER checklist. STAFF also grants
TESTER checklist access. Each
role has its own list of other people with that role. For each person, they can
choose whether they want to team, are okay with teaming, or do not want to
team. They can also clear a choice. Other players cannot see their choices;
admins use the “do not want to team” choices to flag conflicts in Team Making.
Choices are stored separately for each role. Whitelist membership alone does
not grant checklist access.

## Team Making

Admins can open **Team Making** from the Admin panel. It has separate TESTING
(the `TESTER` role), ROSTER, and ASTRIX_ROSTER views. Pick four distinct members
of one group to see any pair where either person marked the other “do not want
to team” in that group's checklist. An unanswered checklist does not count as a
conflict. Teams are drafts in the browser and are not saved.

This is a [T3 Stack](https://create.t3.gg/) project bootstrapped with `create-t3-app`.

## What's next? How do I make an app with this?

We try to keep this project as simple as possible, so you can start with just the scaffolding we set up for you, and add additional things later when they become necessary.

If you are not familiar with the different technologies used in this project, please refer to the respective docs. If you still are in the wind, please join our [Discord](https://t3.gg/discord) and ask for help.

- [Next.js](https://nextjs.org)
- [NextAuth.js](https://next-auth.js.org)
- [Prisma](https://prisma.io)
- [Drizzle](https://orm.drizzle.team)
- [Tailwind CSS](https://tailwindcss.com)
- [tRPC](https://trpc.io)

## Learn More

To learn more about the [T3 Stack](https://create.t3.gg/), take a look at the following resources:

- [Documentation](https://create.t3.gg/)
- [Learn the T3 Stack](https://create.t3.gg/en/faq#what-learning-resources-are-currently-available) — Check out these awesome tutorials

You can check out the [create-t3-app GitHub repository](https://github.com/t3-oss/create-t3-app) — your feedback and contributions are welcome!

## How do I deploy this?

Follow our deployment guides for [Vercel](https://create.t3.gg/en/deployment/vercel), [Netlify](https://create.t3.gg/en/deployment/netlify) and [Docker](https://create.t3.gg/en/deployment/docker) for more information.
