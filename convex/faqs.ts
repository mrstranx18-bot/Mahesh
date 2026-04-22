import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  getAuthenticatedUser,
  assertSocietyAdmin,
  assertSocietyAccess,
} from "./lib/auth";

const categoryValidator = v.union(
  v.literal("rules"),
  v.literal("amenities"),
  v.literal("payments"),
  v.literal("policies"),
  v.literal("general"),
);

export const listBySociety = query({
  args: {
    societyId: v.id("societies"),
    category: v.optional(categoryValidator),
    search: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAccess(user, args.societyId);

    let faqs = await ctx.db
      .query("faqs")
      .withIndex("by_society", (q) => q.eq("societyId", args.societyId))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    if (args.category) faqs = faqs.filter((f) => f.category === args.category);
    if (args.search) {
      const s = args.search.toLowerCase();
      faqs = faqs.filter(
        (f) =>
          f.question.toLowerCase().includes(s) ||
          f.answer.toLowerCase().includes(s),
      );
    }

    return faqs.sort((a, b) => a.order - b.order);
  },
});

export const create = mutation({
  args: {
    societyId: v.id("societies"),
    category: categoryValidator,
    question: v.string(),
    answer: v.string(),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAdmin(user);
    assertSocietyAccess(user, args.societyId);

    return ctx.db.insert("faqs", {
      societyId: args.societyId,
      category: args.category,
      question: args.question,
      answer: args.answer,
      order: args.order,
      isActive: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    faqId: v.id("faqs"),
    category: v.optional(categoryValidator),
    question: v.optional(v.string()),
    answer: v.optional(v.string()),
    order: v.optional(v.number()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAdmin(user);

    const faq = await ctx.db.get(args.faqId);
    if (!faq) throw new Error("FAQ not found");
    assertSocietyAccess(user, faq.societyId);

    const { faqId, ...updates } = args;
    const filtered = Object.fromEntries(
      Object.entries(updates).filter(([, v]) => v !== undefined),
    );
    await ctx.db.patch(faqId, { ...filtered, updatedAt: Date.now() });
  },
});

export const remove = mutation({
  args: { faqId: v.id("faqs") },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAdmin(user);
    const faq = await ctx.db.get(args.faqId);
    if (!faq) throw new Error("FAQ not found");
    assertSocietyAccess(user, faq.societyId);
    await ctx.db.delete(args.faqId);
  },
});
