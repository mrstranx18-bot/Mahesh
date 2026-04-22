import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  societies: defineTable({
    name: v.string(),
    address: v.string(),
    city: v.string(),
    state: v.optional(v.string()),
    pincode: v.optional(v.string()),
    totalUnits: v.number(),
    status: v.union(v.literal("active"), v.literal("inactive")),
    logoStorageId: v.optional(v.id("_storage")),
    createdAt: v.number(),
  }).index("by_status", ["status"]),

  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    phone: v.optional(v.string()),
    role: v.union(
      v.literal("super_admin"),
      v.literal("society_admin"),
      v.literal("owner"),
      v.literal("tenant"),
    ),
    societyId: v.optional(v.id("societies")),
    unitId: v.optional(v.id("units")),
    preferredLanguage: v.string(),
    avatarUrl: v.optional(v.string()),
    isActive: v.boolean(),
    createdAt: v.number(),
    lastLoginAt: v.optional(v.number()),
  })
    .index("by_clerk", ["clerkId"])
    .index("by_society", ["societyId"])
    .index("by_email", ["email"]),

  units: defineTable({
    societyId: v.id("societies"),
    unitNumber: v.string(),
    block: v.optional(v.string()),
    floor: v.number(),
    type: v.optional(v.string()), // 1BHK, 2BHK, etc
    area: v.optional(v.number()),
    ownerId: v.optional(v.id("users")),
    tenantIds: v.array(v.id("users")),
    monthlyMaintenanceAmount: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_society", ["societyId"])
    .index("by_owner", ["ownerId"]),

  maintenance: defineTable({
    unitId: v.id("units"),
    societyId: v.id("societies"),
    month: v.string(), // "2026-04"
    amount: v.number(),
    dueDate: v.number(),
    status: v.union(
      v.literal("paid"),
      v.literal("pending"),
      v.literal("overdue"),
    ),
    paidOn: v.optional(v.number()),
    paidOffline: v.optional(v.boolean()),
    offlineNote: v.optional(v.string()),
    remindersSent: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_unit", ["unitId"])
    .index("by_society_month", ["societyId", "month"])
    .index("by_status", ["status"]),

  complaints: defineTable({
    societyId: v.id("societies"),
    raisedBy: v.id("users"),
    unitId: v.optional(v.id("units")),
    category: v.union(
      v.literal("plumbing"),
      v.literal("electrical"),
      v.literal("security"),
      v.literal("cleanliness"),
      v.literal("noise"),
      v.literal("parking"),
      v.literal("other"),
    ),
    priority: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("urgent"),
    ),
    title: v.string(),
    description: v.string(),
    status: v.union(
      v.literal("open"),
      v.literal("in_progress"),
      v.literal("resolved"),
      v.literal("closed"),
    ),
    attachments: v.array(v.string()),
    assignedTo: v.optional(v.id("users")),
    resolvedAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_society", ["societyId"])
    .index("by_user", ["raisedBy"])
    .index("by_status", ["status"])
    .index("by_society_status", ["societyId", "status"]),

  complaintComments: defineTable({
    complaintId: v.id("complaints"),
    authorId: v.id("users"),
    text: v.string(),
    createdAt: v.number(),
  }).index("by_complaint", ["complaintId"]),

  faqs: defineTable({
    societyId: v.id("societies"),
    category: v.union(
      v.literal("rules"),
      v.literal("amenities"),
      v.literal("payments"),
      v.literal("policies"),
      v.literal("general"),
    ),
    question: v.string(),
    answer: v.string(),
    order: v.number(),
    isActive: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_society", ["societyId"])
    .index("by_society_category", ["societyId", "category"]),

  emergencyContacts: defineTable({
    societyId: v.id("societies"),
    name: v.string(),
    role: v.string(),
    phone: v.string(),
    category: v.union(
      v.literal("fire"),
      v.literal("police"),
      v.literal("ambulance"),
      v.literal("security"),
      v.literal("electrician"),
      v.literal("plumber"),
      v.literal("hospital"),
      v.literal("other"),
    ),
    isGlobal: v.boolean(),
    order: v.number(),
    createdAt: v.number(),
  }).index("by_society", ["societyId"]),

  vendors: defineTable({
    societyId: v.id("societies"),
    name: v.string(),
    category: v.union(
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
    ),
    phone: v.string(),
    email: v.optional(v.string()),
    services: v.array(v.string()),
    avgRating: v.number(),
    reviewCount: v.number(),
    verified: v.boolean(),
    notes: v.optional(v.string()),
    isActive: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_society", ["societyId"])
    .index("by_society_category", ["societyId", "category"]),

  vendorReviews: defineTable({
    vendorId: v.id("vendors"),
    authorId: v.id("users"),
    societyId: v.id("societies"),
    rating: v.number(),
    comment: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_vendor", ["vendorId"])
    .index("by_author", ["authorId"]),

  announcements: defineTable({
    societyId: v.id("societies"),
    authorId: v.id("users"),
    title: v.string(),
    body: v.string(),
    category: v.union(
      v.literal("urgent"),
      v.literal("events"),
      v.literal("maintenance"),
      v.literal("general"),
    ),
    pinned: v.boolean(),
    pushViaWhatsapp: v.optional(v.boolean()),
    pushViaSms: v.optional(v.boolean()),
    expiresAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_society", ["societyId"])
    .index("by_society_pinned", ["societyId", "pinned"]),

  societyPaymentConfig: defineTable({
    societyId: v.id("societies"),
    razorpayKeyId: v.string(),
    razorpayKeySecretEncrypted: v.string(),
    webhookSecret: v.string(),
    enabled: v.boolean(),
    updatedAt: v.number(),
  }).index("by_society", ["societyId"]),

  payments: defineTable({
    societyId: v.id("societies"),
    maintenanceId: v.id("maintenance"),
    userId: v.id("users"),
    amount: v.number(),
    razorpayOrderId: v.string(),
    razorpayPaymentId: v.optional(v.string()),
    status: v.union(
      v.literal("created"),
      v.literal("attempted"),
      v.literal("paid"),
      v.literal("failed"),
      v.literal("refunded"),
    ),
    method: v.optional(v.string()),
    receiptStorageId: v.optional(v.id("_storage")),
    failureReason: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_society", ["societyId"])
    .index("by_order", ["razorpayOrderId"])
    .index("by_maintenance", ["maintenanceId"])
    .index("by_user", ["userId"]),

  notifications: defineTable({
    societyId: v.optional(v.id("societies")),
    userId: v.id("users"),
    channel: v.union(
      v.literal("whatsapp"),
      v.literal("sms"),
      v.literal("email"),
      v.literal("in_app"),
    ),
    template: v.string(),
    payload: v.string(),
    status: v.union(
      v.literal("queued"),
      v.literal("sent"),
      v.literal("delivered"),
      v.literal("failed"),
      v.literal("read"),
    ),
    providerMessageId: v.optional(v.string()),
    errorMessage: v.optional(v.string()),
    readAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_society", ["societyId"])
    .index("by_user_status", ["userId", "status"]),

  notificationPreferences: defineTable({
    userId: v.id("users"),
    whatsappEnabled: v.boolean(),
    smsEnabled: v.boolean(),
    emailEnabled: v.boolean(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  messageTemplates: defineTable({
    key: v.string(),
    channel: v.union(
      v.literal("whatsapp"),
      v.literal("sms"),
      v.literal("email"),
    ),
    locale: v.string(),
    subject: v.optional(v.string()),
    body: v.string(),
    msg91TemplateId: v.optional(v.string()),
    isActive: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_key_channel_locale", ["key", "channel", "locale"]),

  invitations: defineTable({
    email: v.string(),
    role: v.union(
      v.literal("society_admin"),
      v.literal("owner"),
      v.literal("tenant"),
    ),
    societyId: v.id("societies"),
    unitId: v.optional(v.id("units")),
    invitedBy: v.id("users"),
    token: v.string(),
    expiresAt: v.number(),
    claimedAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_token", ["token"])
    .index("by_email", ["email"]),

  auditLogs: defineTable({
    societyId: v.optional(v.id("societies")),
    actorId: v.id("users"),
    action: v.string(),
    resource: v.string(),
    resourceId: v.optional(v.string()),
    details: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_society", ["societyId"])
    .index("by_actor", ["actorId"]),
});
