import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  getAuthenticatedUser,
  assertSocietyAdmin,
  assertSocietyAccess,
} from "./lib/auth";

export const listBySociety = query({
  args: { societyId: v.id("societies") },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAccess(user, args.societyId);
    return ctx.db
      .query("units")
      .withIndex("by_society", (q) => q.eq("societyId", args.societyId))
      .collect();
  },
});

export const get = query({
  args: { unitId: v.id("units") },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    const unit = await ctx.db.get(args.unitId);
    if (!unit) throw new Error("Unit not found");
    assertSocietyAccess(user, unit.societyId);
    return unit;
  },
});

export const create = mutation({
  args: {
    societyId: v.id("societies"),
    unitNumber: v.string(),
    block: v.optional(v.string()),
    floor: v.number(),
    type: v.optional(v.string()),
    area: v.optional(v.number()),
    monthlyMaintenanceAmount: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAdmin(user);
    assertSocietyAccess(user, args.societyId);

    return ctx.db.insert("units", {
      societyId: args.societyId,
      unitNumber: args.unitNumber,
      block: args.block,
      floor: args.floor,
      type: args.type,
      area: args.area,
      tenantIds: [],
      monthlyMaintenanceAmount: args.monthlyMaintenanceAmount,
      createdAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    unitId: v.id("units"),
    unitNumber: v.optional(v.string()),
    block: v.optional(v.string()),
    floor: v.optional(v.number()),
    type: v.optional(v.string()),
    area: v.optional(v.number()),
    monthlyMaintenanceAmount: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    const unit = await ctx.db.get(args.unitId);
    if (!unit) throw new Error("Unit not found");
    assertSocietyAdmin(user);
    assertSocietyAccess(user, unit.societyId);

    const { unitId, ...updates } = args;
    const filtered = Object.fromEntries(
      Object.entries(updates).filter(([, v]) => v !== undefined),
    );
    await ctx.db.patch(unitId, filtered);
  },
});

export const assignOwner = mutation({
  args: { unitId: v.id("units"), ownerId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    const unit = await ctx.db.get(args.unitId);
    if (!unit) throw new Error("Unit not found");
    assertSocietyAdmin(user);
    assertSocietyAccess(user, unit.societyId);

    await ctx.db.patch(args.unitId, { ownerId: args.ownerId });
    await ctx.db.patch(args.ownerId, {
      unitId: args.unitId,
      societyId: unit.societyId,
      role: "owner",
    });
  },
});

export const addTenant = mutation({
  args: { unitId: v.id("units"), tenantId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    const unit = await ctx.db.get(args.unitId);
    if (!unit) throw new Error("Unit not found");

    // Owner can add tenants to their own unit; admins can too
    const isOwner = user.role === "owner" && user.unitId === args.unitId;
    const isAdmin = user.role === "super_admin" || user.role === "society_admin";
    if (!isOwner && !isAdmin) throw new Error("Not authorized to add tenant.");

    const tenantIds = [...new Set([...unit.tenantIds, args.tenantId])];
    await ctx.db.patch(args.unitId, { tenantIds });
    await ctx.db.patch(args.tenantId, {
      unitId: args.unitId,
      societyId: unit.societyId,
      role: "tenant",
    });
  },
});

export const removeTenant = mutation({
  args: { unitId: v.id("units"), tenantId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    const unit = await ctx.db.get(args.unitId);
    if (!unit) throw new Error("Unit not found");

    const isOwner = user.role === "owner" && user.unitId === args.unitId;
    const isAdmin = user.role === "super_admin" || user.role === "society_admin";
    if (!isOwner && !isAdmin) throw new Error("Not authorized.");

    const tenantIds = unit.tenantIds.filter((id) => id !== args.tenantId);
    await ctx.db.patch(args.unitId, { tenantIds });
    await ctx.db.patch(args.tenantId, { unitId: undefined });
  },
});
