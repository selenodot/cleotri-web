import { notFound } from "next/navigation";
import { api } from "../../../convex/_generated/api";
import { AdminPanel } from "./panel";
import { fetchAuthQuery } from "~/lib/auth-server";

export default async function AdminPage() {
  const viewer = await fetchAuthQuery(api.roles.viewer, {});
  if (!viewer?.isAdmin) notFound();

  return <AdminPanel />;
}
