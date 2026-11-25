import { notFound } from "next/navigation";
import { api } from "../../../../convex/_generated/api";
import { fetchAuthQuery } from "~/lib/auth-server";
import { TeamMaker } from "./team-maker";

export default async function TeamMakingPage() {
  const viewer = await fetchAuthQuery(api.roles.viewer, {});
  if (!viewer?.isAdmin) notFound();

  return <TeamMaker />;
}
