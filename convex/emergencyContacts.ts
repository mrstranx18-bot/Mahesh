import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  getAuthenticatedUser,
  assertSocietyAdmin,
  assertSocietyAccess,
} from "./lib/auth";

const categoryValidator = v.union(
  v.literal("fire"),
  v.literal("police"),
  v.literal("ambulance"),
  v.literal("security"),
  v.literal("electrician"),
  v.literal("plumber"),
  v.literal("hospital"),
  v.literal("other"),
);

export const listBySociety = query({
  args: { societyId: v.id("societies") },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAccess(user, args.societyId);
    const contacts = await ctx.db
      .query("emergencyContacts")
      .withIndex("by_society", (q) => q.eq("societyId", args.societyId))
      .collect();
    return contacts.sort((a, b) => a.order - b.order);
  },
});

export const create = mutation({
  args: {
    societyId: v.id("societies"),
    name: v.string(),
    role: v.string(),
    phone: v.string(),
    category: categoryValidator,
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAdmin(user);
    assertSocietyAccess(user, args.societyId);

    return ctx.db.insert("emergencyContacts", {
      societyId: args.societyId,
      name: args.name,
      role: args.role,
      phone: args.phone,
      category: args.category,
      isGlobal: false,
      order: args.order ?? 99,
      createdAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    contactId: v.id("emergencyContacts"),
    name: v.optional(v.string()),
    role: v.optional(v.string()),
    phone: v.optional(v.string()),
    category: v.optional(categoryValidator),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAdmin(user);

    const contact = await ctx.db.get(args.contactId);
    if (!contact) throw new Error("Contact not found");
    assertSocietyAccess(user, contact.societyId);

    const { contactId, ...updates } = args;
    const filtered = Object.fromEntries(
      Object.entries(updates).filter(([, v]) => v !== undefined),
    );
    await ctx.db.patch(contactId, filtered);
  },
});

export const remove = mutation({
  args: { contactId: v.id("emergencyContacts") },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAdmin(user);
    const contact = await ctx.db.get(args.contactId);
    if (!contact) throw new Error("Contact not found");
    assertSocietyAccess(user, contact.societyId);
    await ctx.db.delete(args.contactId);
  },
});
