import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  getAuthenticatedUser,
  assertSocietyAdmin,
  assertSocietyAccess,
} from "./lib/auth";
import { Id } from "./_generated/dataModel";

function generateToken(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let token = "";
  for (let i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

export const create = mutation({
  args: {
    email: v.string(),
    role: v.union(
      v.literal("society_admin"),
      v.literal("owner"),
      v.literal("tenant"),
    ),
    societyId: v.id("societies"),
    unitId: v.optional(v.id("units")),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAdmin(user);
    assertSocietyAccess(user, args.societyId);

    const token = generateToken();
    const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days

    return ctx.db.insert("invitations", {
      email: args.email,
      role: args.role,
      societyId: args.societyId,
      unitId: args.unitId,
      invitedBy: user._id,
      token,
      expiresAt,
      createdAt: Date.now(),
    });
  },
});

export const getByToken = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    return ctx.db
      .query("invitations")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .first();
  },
});

export const claimInvitation = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);

    const invitation = await ctx.db
      .query("invitations")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .first();

    if (!invitation) throw new Error("Invalid invitation token");
    if (invitation.claimedAt) throw new Error("Invitation already claimed");
    if (invitation.expiresAt < Date.now()) throw new Error("Invitation expired");
    if (invitation.email !== user.email) throw new Error("Invitation email mismatch");

    // Update user with role and society
    await ctx.db.patch(user._id, {
      role: invitation.role,
      societyId: invitation.societyId,
      unitId: invitation.unitId,
    });

    // If owner, link unit
    if (invitation.role === "owner" && invitation.unitId) {
      await ctx.db.patch(invitation.unitId, { ownerId: user._id });
    }

    // Mark invitation claimed
    await ctx.db.patch(invitation._id, { claimedAt: Date.now() });

    return { role: invitation.role, societyId: invitation.societyId };
  },
});

export const listBySociety = query({
  args: { societyId: v.id("societies") },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAccess(user, args.societyId);
    return ctx.db
      .query("invitations")
      .withIndex("by_email")
      .filter((q) => q.eq(q.field("societyId"), args.societyId))
      .collect();
  },
});
