import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  getAuthenticatedUser,
  assertSocietyAdmin,
  assertSocietyAccess,
} from "./lib/auth";

const categoryValidator = v.union(
  v.literal("plumber"),
  v.literal("electrician"),
  v.literal("carpenter"),
  v.literal("cleaning"),
  v.literal("ac_repair"),
  v.literal("pest_control"),
  v.literal("movers"),
  v.literal("cook"),
  v.literal("nanny"),
  v.literal("other"),
);

export const listBySociety = query({
  args: {
    societyId: v.id("societies"),
    category: v.optional(categoryValidator),
    verified: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAccess(user, args.societyId);

    let vendors = await ctx.db
      .query("vendors")
      .withIndex("by_society", (q) => q.eq("societyId", args.societyId))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    if (args.category) vendors = vendors.filter((v) => v.category === args.category);
    if (args.verified !== undefined) vendors = vendors.filter((v) => v.verified === args.verified);

    return vendors.sort((a, b) => b.avgRating - a.avgRating);
  },
});

export const create = mutation({
  args: {
    societyId: v.id("societies"),
    name: v.string(),
    category: categoryValidator,
    phone: v.string(),
    email: v.optional(v.string()),
    services: v.array(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAdmin(user);
    assertSocietyAccess(user, args.societyId);

    return ctx.db.insert("vendors", {
      societyId: args.societyId,
      name: args.name,
      category: args.category,
      phone: args.phone,
      email: args.email,
      services: args.services,
      avgRating: 0,
      reviewCount: 0,
      verified: false,
      notes: args.notes,
      isActive: true,
      createdAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    vendorId: v.id("vendors"),
    name: v.optional(v.string()),
    category: v.optional(categoryValidator),
    phone: v.optional(v.string()),
    email: v.optional(v.string()),
    services: v.optional(v.array(v.string())),
    verified: v.optional(v.boolean()),
    notes: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAdmin(user);

    const vendor = await ctx.db.get(args.vendorId);
    if (!vendor) throw new Error("Vendor not found");
    assertSocietyAccess(user, vendor.societyId);

    const { vendorId, ...updates } = args;
    const filtered = Object.fromEntries(
      Object.entries(updates).filter(([, v]) => v !== undefined),
    );
    await ctx.db.patch(vendorId, filtered);
  },
});

export const addReview = mutation({
  args: {
    vendorId: v.id("vendors"),
    rating: v.number(),
    comment: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    const vendor = await ctx.db.get(args.vendorId);
    if (!vendor) throw new Error("Vendor not found");
    assertSocietyAccess(user, vendor.societyId);

    if (args.rating < 1 || args.rating > 5) throw new Error("Rating must be 1-5");

    await ctx.db.insert("vendorReviews", {
      vendorId: args.vendorId,
      authorId: user._id,
      societyId: vendor.societyId,
      rating: args.rating,
      comment: args.comment,
      createdAt: Date.now(),
    });

    const reviews = await ctx.db
      .query("vendorReviews")
      .withIndex("by_vendor", (q) => q.eq("vendorId", args.vendorId))
      .collect();

    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await ctx.db.patch(args.vendorId, {
      avgRating: Math.round(avgRating * 10) / 10,
      reviewCount: reviews.length,
    });
  },
});
