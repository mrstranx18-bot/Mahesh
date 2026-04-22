import { v } from "convex/values";
import { action, mutation, query, internalAction } from "./_generated/server";
import { internal, api } from "./_generated/api";
import { getAuthenticatedUser } from "./lib/auth";

export const listMyNotifications = query({
  args: { unreadOnly: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    let notifications = await ctx.db
      .query("notifications")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .filter((q) => q.eq(q.field("channel"), "in_app"))
      .order("desc")
      .take(50);

    if (args.unreadOnly) {
      notifications = notifications.filter((n) => !n.readAt);
    }

    return notifications;
  },
});

export const markRead = mutation({
  args: { notificationId: v.id("notifications") },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    const notif = await ctx.db.get(args.notificationId);
    if (!notif || notif.userId !== user._id) throw new Error("Not found");
    await ctx.db.patch(args.notificationId, {
      readAt: Date.now(),
      status: "read",
    });
  },
});

export const markAllRead = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await getAuthenticatedUser(ctx);
    const unread = await ctx.db
      .query("notifications")
      .withIndex("by_user_status", (q) =>
        q.eq("userId", user._id).eq("status", "queued"),
      )
      .filter((q) => q.eq(q.field("channel"), "in_app"))
      .collect();

    for (const n of unread) {
      await ctx.db.patch(n._id, { readAt: Date.now(), status: "read" });
    }
  },
});

export const getPreferences = query({
  args: {},
  handler: async (ctx) => {
    const user = await getAuthenticatedUser(ctx);
    return ctx.db
      .query("notificationPreferences")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .first();
  },
});

export const savePreferences = mutation({
  args: {
    whatsappEnabled: v.boolean(),
    smsEnabled: v.boolean(),
    emailEnabled: v.boolean(),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    const existing = await ctx.db
      .query("notificationPreferences")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, { ...args, updatedAt: Date.now() });
    } else {
      await ctx.db.insert("notificationPreferences", {
        userId: user._id,
        ...args,
        updatedAt: Date.now(),
      });
    }
  },
});

export const sendMsg91Sms = internalAction({
  args: {
    phone: v.string(),
    message: v.string(),
    notificationId: v.optional(v.id("notifications")),
  },
  handler: async (ctx, args) => {
    const authKey = process.env.MSG91_AUTH_KEY;
    const senderId = process.env.MSG91_SENDER_ID;
    if (!authKey || !senderId) {
      console.error("MSG91 credentials not configured");
      return;
    }

    try {
      const response = await fetch("https://api.msg91.com/api/v2/sendsms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authkey: authKey,
        },
        body: JSON.stringify({
          sender: senderId,
          route: "4", // transactional
          country: "91",
          sms: [
            {
              message: args.message,
              to: [args.phone.replace("+91", "").replace(/\s/g, "")],
            },
          ],
        }),
      });

      const data = await response.json() as { type?: string; message?: string };
      if (args.notificationId) {
        if (data.type === "success") {
          await ctx.runMutation(internal.notifications.updateNotificationStatus, {
            notificationId: args.notificationId,
            status: "sent",
            providerMessageId: data.message,
          });
        } else {
          await ctx.runMutation(internal.notifications.updateNotificationStatus, {
            notificationId: args.notificationId,
            status: "failed",
            errorMessage: JSON.stringify(data),
          });
        }
      }
    } catch (err) {
      console.error("MSG91 SMS error:", err);
    }
  },
});

export const sendMsg91WhatsApp = internalAction({
  args: {
    phone: v.string(),
    templateId: v.string(),
    variables: v.array(v.string()),
    notificationId: v.optional(v.id("notifications")),
  },
  handler: async (ctx, args) => {
    const authKey = process.env.MSG91_AUTH_KEY;
    const integrated = process.env.MSG91_WHATSAPP_INTEGRATED_NUMBER;
    if (!authKey || !integrated) {
      console.error("MSG91 WhatsApp credentials not configured");
      return;
    }

    try {
      const response = await fetch("https://api.msg91.com/api/v5/whatsapp/whatsapp-outbound-message/bulk/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authkey: authKey,
        },
        body: JSON.stringify({
          integrated_number: integrated,
          content_type: "template",
          payload: {
            messaging_product: "whatsapp",
            type: "template",
            template: {
              name: args.templateId,
              language: { code: "en" },
              components: args.variables.length > 0 ? [
                {
                  type: "body",
                  parameters: args.variables.map((v) => ({ type: "text", text: v })),
                },
              ] : [],
            },
            to: args.phone.replace("+91", "91"),
          },
        }),
      });

      const data = await response.json() as { type?: string; message?: string };
      if (args.notificationId) {
        await ctx.runMutation(internal.notifications.updateNotificationStatus, {
          notificationId: args.notificationId,
          status: data.type === "success" ? "sent" : "failed",
          errorMessage: data.type !== "success" ? JSON.stringify(data) : undefined,
        });
      }
    } catch (err) {
      console.error("MSG91 WhatsApp error:", err);
    }
  },
});

export const sendResendEmail = internalAction({
  args: {
    to: v.string(),
    subject: v.string(),
    html: v.string(),
    notificationId: v.optional(v.id("notifications")),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL ?? "noreply@yourdomain.com";
    if (!apiKey) {
      console.error("Resend API key not configured");
      return;
    }

    try {
      const { Resend } = require("resend");
      const resend = new Resend(apiKey);
      const { data, error } = await resend.emails.send({
        from,
        to: [args.to],
        subject: args.subject,
        html: args.html,
      });

      if (args.notificationId) {
        await ctx.runMutation(internal.notifications.updateNotificationStatus, {
          notificationId: args.notificationId,
          status: error ? "failed" : "sent",
          providerMessageId: data?.id,
          errorMessage: error ? String(error) : undefined,
        });
      }
    } catch (err) {
      console.error("Resend error:", err);
    }
  },
});

export const updateNotificationStatus = mutation({
  args: {
    notificationId: v.id("notifications"),
    status: v.union(
      v.literal("queued"),
      v.literal("sent"),
      v.literal("delivered"),
      v.literal("failed"),
      v.literal("read"),
    ),
    providerMessageId: v.optional(v.string()),
    errorMessage: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { notificationId, ...updates } = args;
    const filtered = Object.fromEntries(
      Object.entries(updates).filter(([, v]) => v !== undefined),
    );
    await ctx.db.patch(notificationId, filtered);
  },
});
