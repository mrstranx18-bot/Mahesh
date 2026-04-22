import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthenticatedUser, assertSuperAdmin, assertSocietyAccess } from "./lib/auth";

export const list = query({
  args: { status: v.optional(v.union(v.literal("active"), v.literal("inactive"))) },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    if (user.role === "super_admin") {
      const all = await ctx.db.query("societies").collect();
      return args.status ? all.filter((s) => s.status === args.status) : all;
    }
    if (!user.societyId) return [];
    const society = await ctx.db.get(user.societyId);
    return society ? [society] : [];
  },
});

export const get = query({
  args: { societyId: v.id("societies") },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAccess(user, args.societyId);
    return ctx.db.get(args.societyId);
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    address: v.string(),
    city: v.string(),
    state: v.optional(v.string()),
    pincode: v.optional(v.string()),
    totalUnits: v.number(),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSuperAdmin(user);

    const id = await ctx.db.insert("societies", {
      name: args.name,
      address: args.address,
      city: args.city,
      state: args.state,
      pincode: args.pincode,
      totalUnits: args.totalUnits,
      status: "active",
      createdAt: Date.now(),
    });

    await ctx.db.insert("auditLogs", {
      actorId: user._id,
      action: "create_society",
      resource: "societies",
      resourceId: id,
      createdAt: Date.now(),
    });

    return id;
  },
});

export const update = mutation({
  args: {
    societyId: v.id("societies"),
    name: v.optional(v.string()),
    address: v.optional(v.string()),
    city: v.optional(v.string()),
    state: v.optional(v.string()),
    pincode: v.optional(v.string()),
    totalUnits: v.optional(v.number()),
    status: v.optional(v.union(v.literal("active"), v.literal("inactive"))),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSuperAdmin(user);

    const { societyId, ...updates } = args;
    const filtered = Object.fromEntries(
      Object.entries(updates).filter(([, v]) => v !== undefined),
    );

    await ctx.db.patch(societyId, filtered);

    await ctx.db.insert("auditLogs", {
      actorId: user._id,
      action: "update_society",
      resource: "societies",
      resourceId: societyId,
      createdAt: Date.now(),
    });
  },
});

export const getSocietyStats = query({
  args: { societyId: v.id("societies") },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAccess(user, args.societyId);

    const [units, members, openComplaints, pendingMaintenance] =
      await Promise.all([
        ctx.db
          .query("units")
          .withIndex("by_society", (q) => q.eq("societyId", args.societyId))
          .collect(),
        ctx.db
          .query("users")
          .withIndex("by_society", (q) => q.eq("societyId", args.societyId))
          .collect(),
        ctx.db
          .query("complaints")
          .withIndex("by_society_status", (q) =>
            q.eq("societyId", args.societyId).eq("status", "open"),
          )
          .collect(),
        ctx.db
          .query("maintenance")
          .withIndex("by_status", (q) => q.eq("status", "pending"))
          .filter((q) => q.eq(q.field("societyId"), args.societyId))
          .collect(),
      ]);

    return {
      totalUnits: units.length,
      totalMembers: members.length,
      openComplaints: openComplaints.length,
      pendingMaintenance: pendingMaintenance.length,
    };
  },
});
