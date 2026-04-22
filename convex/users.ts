import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";
import { getAuthenticatedUser, assertSuperAdmin, assertSocietyAccess } from "./lib/auth";
import { Id } from "./_generated/dataModel";

export const getMe = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    return ctx.db
      .query("users")
      .withIndex("by_clerk", (q) => q.eq("clerkId", identity.subject))
      .first();
  },
});

export const createOrUpdateUser = internalMutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    phone: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    preferredLanguage: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerk", (q) => q.eq("clerkId", args.clerkId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        name: args.name,
        email: args.email,
        avatarUrl: args.avatarUrl,
        lastLoginAt: Date.now(),
      });
      return existing._id;
    }

    return ctx.db.insert("users", {
      clerkId: args.clerkId,
      email: args.email,
      name: args.name,
      phone: args.phone,
      role: "tenant",
      preferredLanguage: args.preferredLanguage ?? "en",
      avatarUrl: args.avatarUrl,
      isActive: true,
      createdAt: Date.now(),
    });
  },
});

export const listBySociety = query({
  args: { societyId: v.id("societies") },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAccess(user, args.societyId);
    return ctx.db
      .query("users")
      .withIndex("by_society", (q) => q.eq("societyId", args.societyId))
      .collect();
  },
});

export const listAll = query({
  args: {
    role: v.optional(
      v.union(
        v.literal("super_admin"),
        v.literal("society_admin"),
        v.literal("owner"),
        v.literal("tenant"),
      ),
    ),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSuperAdmin(user);
    const all = await ctx.db.query("users").collect();
    if (args.role) return all.filter((u) => u.role === args.role);
    return all;
  },
});

export const assignRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(
      v.literal("super_admin"),
      v.literal("society_admin"),
      v.literal("owner"),
      v.literal("tenant"),
    ),
    societyId: v.optional(v.id("societies")),
    unitId: v.optional(v.id("units")),
  },
  handler: async (ctx, args) => {
    const actor = await getAuthenticatedUser(ctx);
    assertSuperAdmin(actor);

    await ctx.db.patch(args.userId, {
      role: args.role,
      societyId: args.societyId,
      unitId: args.unitId,
    });

    await ctx.db.insert("auditLogs", {
      actorId: actor._id,
      action: "assign_role",
      resource: "users",
      resourceId: args.userId,
      details: JSON.stringify({ role: args.role }),
      createdAt: Date.now(),
    });
  },
});

export const updateProfile = mutation({
  args: {
    name: v.optional(v.string()),
    phone: v.optional(v.string()),
    preferredLanguage: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    const updates: Record<string, unknown> = {};
    if (args.name) updates.name = args.name;
    if (args.phone) updates.phone = args.phone;
    if (args.preferredLanguage) updates.preferredLanguage = args.preferredLanguage;
    await ctx.db.patch(user._id, updates);
  },
});

export const deactivateUser = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const actor = await getAuthenticatedUser(ctx);
    assertSuperAdmin(actor);
    await ctx.db.patch(args.userId, { isActive: false });
    await ctx.db.insert("auditLogs", {
      actorId: actor._id,
      action: "deactivate_user",
      resource: "users",
      resourceId: args.userId,
      createdAt: Date.now(),
    });
  },
});

export const seedSuperAdmin = internalMutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerk", (q) => q.eq("clerkId", args.clerkId))
      .first();
    if (existing) {
      await ctx.db.patch(existing._id, { role: "super_admin" });
      return existing._id;
    }
    return ctx.db.insert("users", {
      clerkId: args.clerkId,
      email: args.email,
      name: args.name,
      role: "super_admin",
      preferredLanguage: "en",
      isActive: true,
      createdAt: Date.now(),
    });
  },
});
