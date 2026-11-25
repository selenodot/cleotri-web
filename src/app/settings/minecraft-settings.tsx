"use client";

import { useState, type FormEvent } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";

export function MinecraftSettings({
  initialUsername,
}: {
  initialUsername: string;
}) {
  const [username, setUsername] = useState(initialUsername);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const saveUsername = useMutation(api.profiles.setMinecraftUsername);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    try {
      await saveUsername({ username });
      setMessage("Minecraft username saved.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not save username.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <section
      aria-labelledby="minecraft-heading"
      className="mt-6 rounded-lg border border-violet-800 bg-[#21192f] p-6"
    >
      <h2 id="minecraft-heading" className="text-lg font-semibold">
        Minecraft Java username
      </h2>
      <p className="mt-2 text-sm text-violet-200">
        Your in-game username!
      </p>
      <form onSubmit={save} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <label className="flex-1">
          <span className="sr-only">Minecraft Java username</span>
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            maxLength={16}
            pattern="[A-Za-z0-9_]{3,16}"
            placeholder="Minecraft username"
            autoComplete="off"
            className="w-full rounded border border-violet-700 bg-[#100d1a] px-3 py-2 text-violet-50 placeholder:text-violet-400 focus-visible:outline-2 focus-visible:outline-violet-400"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-violet-600 px-4 py-2 font-medium text-white hover:bg-violet-500 disabled:opacity-50"
        >
          Save
        </button>
      </form>
      {message && (
        <p role="status" className="mt-3 text-sm text-violet-200">
          {message}
        </p>
      )}
    </section>
  );
}
