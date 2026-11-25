import { notFound } from "next/navigation";
import { api } from "../../../convex/_generated/api";
import { fetchAuthQuery } from "~/lib/auth-server";
import { getChecklistRoles } from "~/lib/checklist-roles";
import { Checklist } from "./checklist";

export default async function ChecklistPage() {
  const viewer = await fetchAuthQuery(api.roles.viewer, {});
  if (!viewer) notFound();
  const initialRoles = getChecklistRoles(viewer.roles, viewer.isAdmin);
  if (initialRoles.length === 0) notFound();

  return <Checklist initialRoles={initialRoles} />;
}
