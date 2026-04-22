import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";
import {
  getAuthenticatedUser,
  assertSocietyAdmin,
  assertSocietyAccess,
} from "./lib/auth";

export const listBySocietyMonth = query({
  args: { societyId: v.id("societies"), month: v.string() },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAccess(user, args.societyId);
    return ctx.db
      .query("maintenance")
      .withIndex("by_society_month", (q) =>
        q.eq("societyId", args.societyId).eq("month", args.month),
      )
      .collect();
  },
});

export const listByUnit = query({
  args: { unitId: v.id("units") },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    const unit = await ctx.db.get(args.unitId);
    if (!unit) throw new Error("Unit not found");
    assertSocietyAccess(user, unit.societyId);
    return ctx.db
      .query("maintenance")
      .withIndex("by_unit", (q) => q.eq("unitId", args.unitId))
      .order("desc")
      .collect();
  },
});

export const getMyMaintenance = query({
  args: {},
  handler: async (ctx) => {
    const user = await getAuthenticatedUser(ctx);
    if (!user.unitId) return [];
    return ctx.db
      .query("maintenance")
      .withIndex("by_unit", (q) => q.eq("unitId", user.unitId!))
      .order("desc")
      .take(12);
  },
});

export const generateMonthlyBills = mutation({
  args: {
    societyId: v.id("societies"),
    month: v.string(),
    dueDate: v.number(),
    defaultAmount: v.number(),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAdmin(user);
    assertSocietyAccess(user, args.societyId);

    const units = await ctx.db
      .query("units")
      .withIndex("by_society", (q) => q.eq("societyId", args.societyId))
      .collect();

    const existingBills = await ctx.db
      .query("maintenance")
      .withIndex("by_society_month", (q) =>
        q.eq("societyId", args.societyId).eq("month", args.month),
      )
      .collect();

    const existingUnitIds = new Set(existingBills.map((b) => b.unitId));
    let created = 0;

    for (const unit of units) {
      if (existingUnitIds.has(unit._id)) continue;
      const amount = unit.monthlyMaintenanceAmount ?? args.defaultAmount;
      await ctx.db.insert("maintenance", {
        unitId: unit._id,
        societyId: args.societyId,
        month: args.month,
        amount,
        dueDate: args.dueDate,
        status: "pending",
        createdAt: Date.now(),
      });
      created++;
    }

    return { created, total: units.length };
  },
});

export const markPaidOffline = mutation({
  args: {
    maintenanceId: v.id("maintenance"),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAdmin(user);

    const bill = await ctx.db.get(args.maintenanceId);
    if (!bill) throw new Error("Bill not found");
    assertSocietyAccess(user, bill.societyId);

    await ctx.db.patch(args.maintenanceId, {
      status: "paid",
      paidOn: Date.now(),
      paidOffline: true,
      offlineNote: args.note,
    });
  },
});

export const updateOverdueStatus = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const pending = await ctx.db
      .query("maintenance")
      .withIndex("by_status", (q) => q.eq("status", "pending"))
      .collect();

    let updated = 0;
    for (const bill of pending) {
      if (bill.dueDate < now) {
        await ctx.db.patch(bill._id, { status: "overdue" });
        updated++;
      }
    }
    return { updated };
  },
});

export const getSocietyMaintenanceSummary = query({
  args: { societyId: v.id("societies"), month: v.string() },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAccess(user, args.societyId);

    const bills = await ctx.db
      .query("maintenance")
      .withIndex("by_society_month", (q) =>
        q.eq("societyId", args.societyId).eq("month", args.month),
      )
      .collect();

    const paid = bills.filter((b) => b.status === "paid");
    const pending = bills.filter((b) => b.status === "pending");
    const overdue = bills.filter((b) => b.status === "overdue");

    return {
      total: bills.length,
      paid: paid.length,
      pending: pending.length,
      overdue: overdue.length,
      totalAmount: bills.reduce((sum, b) => sum + b.amount, 0),
      collectedAmount: paid.reduce((sum, b) => sum + b.amount, 0),
    };
  },
});
