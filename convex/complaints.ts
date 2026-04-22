import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  getAuthenticatedUser,
  assertSocietyAdmin,
  assertSocietyAccess,
} from "./lib/auth";

const categoryValidator = v.union(
  v.literal("plumbing"),
  v.literal("electrical"),
  v.literal("security"),
  v.literal("cleanliness"),
  v.literal("noise"),
  v.literal("parking"),
  v.literal("other"),
);

const priorityValidator = v.union(
  v.literal("low"),
  v.literal("medium"),
  v.literal("high"),
  v.literal("urgent"),
);

const statusValidator = v.union(
  v.literal("open"),
  v.literal("in_progress"),
  v.literal("resolved"),
  v.literal("closed"),
);

export const listBySociety = query({
  args: {
    societyId: v.id("societies"),
    status: v.optional(statusValidator),
    category: v.optional(categoryValidator),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAccess(user, args.societyId);

    let complaints = await ctx.db
      .query("complaints")
      .withIndex("by_society", (q) => q.eq("societyId", args.societyId))
      .order("desc")
      .collect();

    if (args.status) complaints = complaints.filter((c) => c.status === args.status);
    if (args.category) complaints = complaints.filter((c) => c.category === args.category);

    return complaints;
  },
});

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const user = await getAuthenticatedUser(ctx);
    return ctx.db
      .query("complaints")
      .withIndex("by_user", (q) => q.eq("raisedBy", user._id))
      .order("desc")
      .collect();
  },
});

export const get = query({
  args: { complaintId: v.id("complaints") },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    const complaint = await ctx.db.get(args.complaintId);
    if (!complaint) throw new Error("Complaint not found");
    assertSocietyAccess(user, complaint.societyId);
    return complaint;
  },
});

export const getComments = query({
  args: { complaintId: v.id("complaints") },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    const complaint = await ctx.db.get(args.complaintId);
    if (!complaint) throw new Error("Complaint not found");
    assertSocietyAccess(user, complaint.societyId);

    return ctx.db
      .query("complaintComments")
      .withIndex("by_complaint", (q) => q.eq("complaintId", args.complaintId))
      .collect();
  },
});

export const file = mutation({
  args: {
    societyId: v.id("societies"),
    category: categoryValidator,
    priority: priorityValidator,
    title: v.string(),
    description: v.string(),
    attachments: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAccess(user, args.societyId);

    if (user.role !== "owner" && user.role !== "tenant") {
      throw new Error("Only residents can file complaints.");
    }

    const id = await ctx.db.insert("complaints", {
      societyId: args.societyId,
      raisedBy: user._id,
      unitId: user.unitId,
      category: args.category,
      priority: args.priority,
      title: args.title,
      description: args.description,
      status: "open",
      attachments: args.attachments,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    // Queue notification to society admin
    await ctx.db.insert("notifications", {
      societyId: args.societyId,
      userId: user._id,
      channel: "in_app",
      template: "complaint_filed",
      payload: JSON.stringify({ complaintId: id, title: args.title }),
      status: "queued",
      createdAt: Date.now(),
    });

    return id;
  },
});

export const updateStatus = mutation({
  args: {
    complaintId: v.id("complaints"),
    status: statusValidator,
    assignedTo: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAdmin(user);

    const complaint = await ctx.db.get(args.complaintId);
    if (!complaint) throw new Error("Complaint not found");
    assertSocietyAccess(user, complaint.societyId);

    const updates: Record<string, unknown> = {
      status: args.status,
      updatedAt: Date.now(),
    };
    if (args.assignedTo !== undefined) updates.assignedTo = args.assignedTo;
    if (args.status === "resolved") updates.resolvedAt = Date.now();

    await ctx.db.patch(args.complaintId, updates);

    // Notify complainant
    await ctx.db.insert("notifications", {
      societyId: complaint.societyId,
      userId: complaint.raisedBy,
      channel: "in_app",
      template: "complaint_status_changed",
      payload: JSON.stringify({ status: args.status, title: complaint.title }),
      status: "queued",
      createdAt: Date.now(),
    });
  },
});

export const addComment = mutation({
  args: {
    complaintId: v.id("complaints"),
    text: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    const complaint = await ctx.db.get(args.complaintId);
    if (!complaint) throw new Error("Complaint not found");
    assertSocietyAccess(user, complaint.societyId);

    return ctx.db.insert("complaintComments", {
      complaintId: args.complaintId,
      authorId: user._id,
      text: args.text,
      createdAt: Date.now(),
    });
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await getAuthenticatedUser(ctx);
    return ctx.storage.generateUploadUrl();
  },
});
