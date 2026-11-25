import { redirect } from "next/navigation";
import { api } from "../../../convex/_generated/api";
import { MinecraftSettings } from "./minecraft-settings";
import { fetchAuthQuery } from "~/lib/auth-server";

export default async function SettingsPage() {
  const viewer = await fetchAuthQuery(api.roles.viewer, {});
  if (!viewer) redirect("/");

  const roleLabel =
    [viewer.isAdmin ? "Admin" : null, ...viewer.roles]
      .filter(Boolean)
      .join(", ") || "No role";

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-semibold text-violet-50">Settings</h1>
      <p className="mt-2 text-violet-200">Your Discord account details.</p>

      <section
        aria-labelledby="account-heading"
        className="mt-8 rounded-lg border border-violet-800 bg-[#21192f] p-6"
      >
        <h2
          id="account-heading"
          className="text-lg font-semibold text-violet-50"
        >
          Account
        </h2>
        <dl className="mt-5 divide-y divide-violet-800">
          <div className="flex flex-wrap justify-between gap-2 py-3">
            <dt className="text-violet-300">Username</dt>
            <dd className="break-all text-violet-50">{viewer.name}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2 py-3">
            <dt className="text-violet-300">Role</dt>
            <dd className="text-violet-50">{roleLabel}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2 py-3">
            <dt className="text-violet-300">Discord user ID</dt>
            <dd className="font-mono text-sm break-all text-violet-50">
              {viewer.discordId}
            </dd>
          </div>
        </dl>
      </section>
      <MinecraftSettings initialUsername={viewer.minecraftUsername ?? ""} />
    </main>
  );
}
