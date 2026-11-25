export type ChecklistRole = "TESTER" | "ROSTER" | "ASTRIX_ROSTER";
export type AssignedRole = ChecklistRole | "STAFF";

export function getChecklistRoles(
  roles: AssignedRole[],
  isAdmin: boolean,
): ChecklistRole[] {
  if (isAdmin) return ["TESTER"];

  const allowed: ChecklistRole[] = [];
  if (roles.includes("TESTER") || roles.includes("STAFF")) {
    allowed.push("TESTER");
  }
  if (roles.includes("ROSTER")) allowed.push("ROSTER");
  if (roles.includes("ASTRIX_ROSTER")) allowed.push("ASTRIX_ROSTER");
  return allowed;
}
