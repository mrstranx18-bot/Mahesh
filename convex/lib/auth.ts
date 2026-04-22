import { MutationCtx, QueryCtx, ActionCtx } from "../_generated/server";
import { Doc } from "../_generated/dataModel";

export async function getAuthenticatedUser(
  ctx: QueryCtx | MutationCtx,
): Promise<Doc<"users">> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Not authenticated");

  const user = await ctx.db
    .query("users")
    .withIndex("by_clerk", (q) => q.eq("clerkId", identity.subject))
    .first();

  if (!user) throw new Error("User not found. Please complete onboarding.");
  if (!user.isActive) throw new Error("Account is deactivated.");

  return user;
}

export function assertSuperAdmin(user: Doc<"users">) {
  if (user.role !== "super_admin") throw new Error("Super admin access required.");
}

export function assertSocietyAdmin(user: Doc<"users">) {
  if (user.role !== "super_admin" && user.role !== "society_admin") {
    throw new Error("Society admin access required.");
  }
}

export function assertSocietyAccess(
  user: Doc<"users">,
  societyId: string,
) {
  if (user.role === "super_admin") return;
  if (user.societyId !== societyId) {
    throw new Error("Access denied: wrong society.");
  }
}
