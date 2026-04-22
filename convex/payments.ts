import { v } from "convex/values";
import { action, mutation, query, internalMutation } from "./_generated/server";
import { api, internal } from "./_generated/api";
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
      .query("payments")
      .withIndex("by_society", (q) => q.eq("societyId", args.societyId))
      .order("desc")
      .collect();
  },
});

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const user = await getAuthenticatedUser(ctx);
    return ctx.db
      .query("payments")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .collect();
  },
});

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    const user = await getAuthenticatedUser(ctx);
    if (user.role !== "super_admin") throw new Error("Super admin only");
    return ctx.db.query("payments").order("desc").take(500);
  },
});

export const createOrder = action({
  args: {
    maintenanceId: v.id("maintenance"),
  },
  handler: async (ctx, args): Promise<{ orderId: string; amount: number; currency: string; keyId: string }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.runQuery(api.users.getMe);
    if (!user || user.role !== "owner") throw new Error("Only owners can pay");

    const maintenance = await ctx.runQuery(api.maintenance.listByUnit, {
      unitId: user.unitId!,
    });

    const bill = maintenance.find((m) => m._id === args.maintenanceId);
    if (!bill) throw new Error("Bill not found");
    if (bill.status === "paid") throw new Error("Bill already paid");

    // Get society Razorpay config
    const config = await ctx.runQuery(api.payments.getPaymentConfig, {
      societyId: bill.societyId,
    });
    if (!config || !config.enabled) throw new Error("Online payments not configured");

    // Decrypt key (simplified — in production use proper KMS)
    const keySecret = await ctx.runAction(api.payments.decryptKey, {
      encrypted: config.razorpayKeySecretEncrypted,
    });

    // Create Razorpay order
    const Razorpay = require("razorpay");
    const rzp = new Razorpay({
      key_id: config.razorpayKeyId,
      key_secret: keySecret,
    });

    const order = await rzp.orders.create({
      amount: bill.amount * 100, // paise
      currency: "INR",
      receipt: `maint_${args.maintenanceId}`,
      notes: {
        maintenanceId: args.maintenanceId,
        unitId: String(bill.unitId),
        societyId: String(bill.societyId),
        month: bill.month,
      },
    });

    // Record payment record
    await ctx.runMutation(internal.payments.recordOrder, {
      societyId: bill.societyId,
      maintenanceId: args.maintenanceId,
      userId: user._id,
      amount: bill.amount,
      razorpayOrderId: order.id,
    });

    return {
      orderId: order.id,
      amount: bill.amount * 100,
      currency: "INR",
      keyId: config.razorpayKeyId,
    };
  },
});

export const getPaymentConfig = query({
  args: { societyId: v.id("societies") },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAccess(user, args.societyId);
    const config = await ctx.db
      .query("societyPaymentConfig")
      .withIndex("by_society", (q) => q.eq("societyId", args.societyId))
      .first();
    if (!config) return null;
    // Never expose secret to client
    return {
      ...config,
      razorpayKeySecretEncrypted: undefined,
      webhookSecret: undefined,
    };
  },
});

export const savePaymentConfig = mutation({
  args: {
    societyId: v.id("societies"),
    razorpayKeyId: v.string(),
    razorpayKeySecretEncrypted: v.string(),
    webhookSecret: v.string(),
    enabled: v.boolean(),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    assertSocietyAdmin(user);
    assertSocietyAccess(user, args.societyId);

    const existing = await ctx.db
      .query("societyPaymentConfig")
      .withIndex("by_society", (q) => q.eq("societyId", args.societyId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        razorpayKeyId: args.razorpayKeyId,
        razorpayKeySecretEncrypted: args.razorpayKeySecretEncrypted,
        webhookSecret: args.webhookSecret,
        enabled: args.enabled,
        updatedAt: Date.now(),
      });
    } else {
      await ctx.db.insert("societyPaymentConfig", {
        societyId: args.societyId,
        razorpayKeyId: args.razorpayKeyId,
        razorpayKeySecretEncrypted: args.razorpayKeySecretEncrypted,
        webhookSecret: args.webhookSecret,
        enabled: args.enabled,
        updatedAt: Date.now(),
      });
    }
  },
});

export const recordOrder = internalMutation({
  args: {
    societyId: v.id("societies"),
    maintenanceId: v.id("maintenance"),
    userId: v.id("users"),
    amount: v.number(),
    razorpayOrderId: v.string(),
  },
  handler: async (ctx, args) => {
    return ctx.db.insert("payments", {
      societyId: args.societyId,
      maintenanceId: args.maintenanceId,
      userId: args.userId,
      amount: args.amount,
      razorpayOrderId: args.razorpayOrderId,
      status: "created",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

export const markPaid = internalMutation({
  args: {
    razorpayOrderId: v.string(),
    razorpayPaymentId: v.string(),
    method: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const payment = await ctx.db
      .query("payments")
      .withIndex("by_order", (q) => q.eq("razorpayOrderId", args.razorpayOrderId))
      .first();

    if (!payment) throw new Error("Payment record not found");

    await ctx.db.patch(payment._id, {
      razorpayPaymentId: args.razorpayPaymentId,
      status: "paid",
      method: args.method,
      updatedAt: Date.now(),
    });

    // Mark maintenance bill as paid
    await ctx.db.patch(payment.maintenanceId, {
      status: "paid",
      paidOn: Date.now(),
    });

    // Queue receipt email + WhatsApp
    await ctx.db.insert("notifications", {
      societyId: payment.societyId,
      userId: payment.userId,
      channel: "email",
      template: "payment_receipt",
      payload: JSON.stringify({
        amount: payment.amount,
        paymentId: args.razorpayPaymentId,
      }),
      status: "queued",
      createdAt: Date.now(),
    });

    await ctx.db.insert("notifications", {
      societyId: payment.societyId,
      userId: payment.userId,
      channel: "whatsapp",
      template: "payment_receipt",
      payload: JSON.stringify({
        amount: payment.amount,
        paymentId: args.razorpayPaymentId,
      }),
      status: "queued",
      createdAt: Date.now(),
    });
  },
});

export const markFailed = internalMutation({
  args: {
    razorpayOrderId: v.string(),
    failureReason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const payment = await ctx.db
      .query("payments")
      .withIndex("by_order", (q) => q.eq("razorpayOrderId", args.razorpayOrderId))
      .first();

    if (!payment) throw new Error("Payment record not found");

    await ctx.db.patch(payment._id, {
      status: "failed",
      failureReason: args.failureReason,
      updatedAt: Date.now(),
    });
  },
});

export const decryptKey = action({
  args: { encrypted: v.string() },
  handler: async (ctx, args): Promise<string> => {
    // In production, use proper AES-256 decryption with ENCRYPTION_KEY env var
    // This is a placeholder — replace with actual decryption
    const encKey = process.env.ENCRYPTION_KEY;
    if (!encKey) throw new Error("ENCRYPTION_KEY not set");

    // Simple XOR-based demo decryption (use AES in production)
    const buf = Buffer.from(args.encrypted, "base64");
    const keyBuf = Buffer.from(encKey, "utf-8").slice(0, 32);
    const decrypted = Buffer.alloc(buf.length);
    for (let i = 0; i < buf.length; i++) {
      decrypted[i] = buf[i] ^ keyBuf[i % keyBuf.length];
    }
    return decrypted.toString("utf-8");
  },
});
