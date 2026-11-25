"use client";

import { useState, type FormEvent } from "react";
import { useAction, useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

export function AdminApiKeys() {
  const keys = useQuery(api.apiKeys.list);
  const generate = useAction(api.apiKeys.generate);
  const revoke = useMutation(api.apiKeys.revoke);
  const [label, setLabel] = useState("");
  const [newKey, setNewKey] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function createKey(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setNewKey("");
    setCopied(false);
    try {
      const key = await generate({ label: label.trim() });
      setNewKey(key);
      setLabel("");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not generate key",
      );
    } finally {
      setPending(false);
    }
  }

  async function copyKey() {
    try {
      await navigator.clipboard.writeText(newKey);
      setCopied(true);
    } catch {
      setError("Could not copy the key. Select and copy it manually.");
    }
  }

  async function revokeKey(id: NonNullable<typeof keys>[number]["id"]) {
    setError("");
    try {
      await revoke({ id });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not revoke key");
    }
  }

  const siteUrl = process.env.NEXT_PUBLIC_CONVEX_SITE_URL;

  return (
    <section aria-labelledby="api-keys-heading" className="mt-14">
      <h2 id="api-keys-heading" className="text-xl font-semibold">
        API keys
      </h2>
      <p className="mt-2 text-sm text-violet-200">
        Keys can read all three whitelists. Each key is shown once when created.
      </p>
      <form
        onSubmit={createKey}
        className="mt-5 flex flex-col gap-2 sm:flex-row"
      >
        <label className="min-w-0 flex-1">
          <span className="sr-only">API key name</span>
          <input
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="Key name, such as Minecraft server"
            maxLength={80}
            required
            className="w-full rounded border border-violet-700 bg-[#21192f] px-3 py-2 text-violet-50 placeholder:text-violet-400 focus-visible:outline-2 focus-visible:outline-violet-400"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-violet-600 px-4 py-2 font-medium text-white hover:bg-violet-500 disabled:opacity-50"
        >
          Generate key
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-300">
          {error}
        </p>
      )}
      {newKey && (
        <div className="mt-5 rounded-lg border border-violet-500 bg-[#21192f] p-4">
          <p className="text-sm font-semibold">Copy this key now</p>
          <p className="mt-1 text-sm text-violet-200">
            It will not be shown again.
          </p>
          <code className="mt-3 block rounded bg-[#100d1a] p-3 text-sm break-all select-all">
            {newKey}
          </code>
          <button
            type="button"
            onClick={() => void copyKey()}
            className="mt-3 rounded border border-violet-500 px-3 py-2 text-sm hover:bg-violet-700/40"
          >
            {copied ? "Copied" : "Copy key"}
          </button>
        </div>
      )}
      <div className="mt-6 rounded-lg border border-violet-800 bg-[#21192f] p-4 text-sm">
        <p className="font-semibold">Read a whitelist</p>
        <code className="mt-2 block break-all text-violet-200">
          GET {siteUrl}/api/whitelists/ROSTER
        </code>
        <code className="mt-1 block break-all text-violet-200">
          Authorization: Bearer &lt;API_KEY&gt;
        </code>
        <p className="mt-2 text-violet-300">
          Replace ROSTER with TESTER or ASTRIX_ROSTER for the other lists.
        </p>
      </div>
      <h3 className="mt-8 font-semibold">Existing keys</h3>
      {keys === undefined ? (
        <p className="mt-3 text-violet-200">Loading keys…</p>
      ) : keys.length === 0 ? (
        <p className="mt-3 text-violet-200">No API keys yet.</p>
      ) : (
        <ul className="mt-3 divide-y divide-violet-800 border-t border-violet-800">
          {keys.map((key) => (
            <li
              key={key.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div className="min-w-0">
                <p className="font-medium break-all">{key.label}</p>
                <p className="text-xs text-violet-300">
                  {key.prefix}… · Created{" "}
                  {new Date(key.createdAt).toLocaleDateString()}
                  {key.revokedAt ? " · Revoked" : ""}
                </p>
              </div>
              {!key.revokedAt && (
                <button
                  type="button"
                  onClick={() => void revokeKey(key.id)}
                  className="rounded px-3 py-2 text-sm font-medium text-red-300 hover:bg-red-400/10"
                >
                  Revoke
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
