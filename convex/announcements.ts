import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  getAuthenticatedUser,
  assertSocietyAdmin,
  assertSocietyAccess,
} from "./lib/auth";

const categoryValidator = v.union(
  v.literal("urgent"),
  v.literal("events"),
  v.literal("maintenance"),
  v.literal("general"),
);

export const listBySociety = query({
  args: {
    societyId: v.id("societies"),
    category: v.optional(categoryValidator),
    pinnedOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAccess(user, args.societyId);

    let announcements = await ctx.db
      .query("announcements")
      .withIndex("by_society", (q) => q.eq("societyId", args.societyId))
      .order("desc")
      .collect();

    // Filter out expired
    const now = Date.now();
    announcements = announcements.filter(
      (a) => !a.expiresAt || a.expiresAt > now,
    );

    if (args.category) announcements = announcements.filter((a) => a.category === args.category);
    if (args.pinnedOnly) announcements = announcements.filter((a) => a.pinned);

    // Pinned first
    return announcements.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return b.createdAt - a.createdAt;
    });
  },
});

export const create = mutation({
  args: {
    societyId: v.id("societies"),
    title: v.string(),
    body: v.string(),
    category: categoryValidator,
    pinned: v.optional(v.boolean()),
    pushViaWhatsapp: v.optional(v.boolean()),
    pushViaSms: v.optional(v.boolean()),
    expiresAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAdmin(user);
    assertSocietyAccess(user, args.societyId);

    const id = await ctx.db.insert("announcements", {
      societyId: args.societyId,
      authorId: user._id,
      title: args.title,
      body: args.body,
      category: args.category,
      pinned: args.pinned ?? false,
      pushViaWhatsapp: args.pushViaWhatsapp,
      pushViaSms: args.pushViaSms,
      expiresAt: args.expiresAt,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    // If urgent, queue push notifications for all society members
    if (args.category === "urgent" || args.pushViaWhatsapp || args.pushViaSms) {
      const members = await ctx.db
        .query("users")
        .withIndex("by_society", (q) => q.eq("societyId", args.societyId))
        .collect();

      for (const member of members) {
        if (args.pushViaWhatsapp) {
          await ctx.db.insert("notifications", {
            societyId: args.societyId,
            userId: member._id,
            channel: "whatsapp",
            template: "announcement_urgent",
            payload: JSON.stringify({ title: args.title, body: args.body }),
            status: "queued",
            createdAt: Date.now(),
          });
        }
        if (args.pushViaSms) {
          await ctx.db.insert("notifications", {
            societyId: args.societyId,
            userId: member._id,
            channel: "sms",
            template: "announcement_general",
            payload: JSON.stringify({ title: args.title }),
            status: "queued",
            createdAt: Date.now(),
          });
        }
        // Always queue in-app
        await ctx.db.insert("notifications", {
          societyId: args.societyId,
          userId: member._id,
          channel: "in_app",
          template: "new_announcement",
          payload: JSON.stringify({ title: args.title, category: args.category }),
          status: "queued",
          createdAt: Date.now(),
        });
      }
    }

    return id;
  },
});

export const update = mutation({
  args: {
    announcementId: v.id("announcements"),
    title: v.optional(v.string()),
    body: v.optional(v.string()),
    pinned: v.optional(v.boolean()),
    expiresAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAdmin(user);

    const ann = await ctx.db.get(args.announcementId);
    if (!ann) throw new Error("Announcement not found");
    assertSocietyAccess(user, ann.societyId);

    const { announcementId, ...updates } = args;
    const filtered = Object.fromEntries(
      Object.entries(updates).filter(([, v]) => v !== undefined),
    );
    await ctx.db.patch(announcementId, { ...filtered, updatedAt: Date.now() });
  },
});

export const remove = mutation({
  args: { announcementId: v.id("announcements") },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAdmin(user);
    const ann = await ctx.db.get(args.announcementId);
    if (!ann) throw new Error("Announcement not found");
    assertSocietyAccess(user, ann.societyId);
    await ctx.db.delete(args.announcementId);
  },
});
