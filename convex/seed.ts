import { internalMutation } from "./_generated/server";
import { v } from "convex/values";

export const seedDatabase = internalMutation({
  args: {
    superAdminClerkId: v.string(),
    superAdminEmail: v.string(),
  },
  handler: async (ctx, args) => {
    // 1. Super Admin
    let superAdmin = await ctx.db
      .query("users")
      .withIndex("by_clerk", (q) => q.eq("clerkId", args.superAdminClerkId))
      .first();

    if (!superAdmin) {
      const id = await ctx.db.insert("users", {
        clerkId: args.superAdminClerkId,
        email: args.superAdminEmail,
        name: "Super Admin",
        role: "super_admin",
        preferredLanguage: "en",
        isActive: true,
        createdAt: Date.now(),
      });
      superAdmin = await ctx.db.get(id);
    } else {
      await ctx.db.patch(superAdmin._id, { role: "super_admin" });
    }

    // 2. Society 1: Green Valley Apartments
    const society1Id = await ctx.db.insert("societies", {
      name: "Green Valley Apartments",
      address: "123 MG Road, Bandra West",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400050",
      totalUnits: 5,
      status: "active",
      createdAt: Date.now(),
    });

    // 3. Society 2: Sunrise Heights
    const society2Id = await ctx.db.insert("societies", {
      name: "Sunrise Heights",
      address: "45 Koramangala 5th Block",
      city: "Bengaluru",
      state: "Karnataka",
      pincode: "560095",
      totalUnits: 5,
      status: "active",
      createdAt: Date.now(),
    });

    // 4. Society Admin for Society 1
    const admin1Id = await ctx.db.insert("users", {
      clerkId: "seed_admin_1",
      email: "admin1@greenvalley.com",
      name: "Ravi Kumar",
      role: "society_admin",
      societyId: society1Id,
      preferredLanguage: "hi",
      isActive: true,
      createdAt: Date.now(),
    });

    // 5. Society Admin for Society 2
    const admin2Id = await ctx.db.insert("users", {
      clerkId: "seed_admin_2",
      email: "admin2@sunriseheights.com",
      name: "Priya Nair",
      role: "society_admin",
      societyId: society2Id,
      preferredLanguage: "kn",
      isActive: true,
      createdAt: Date.now(),
    });

    // 6. Units for Society 1
    const unit1 = await ctx.db.insert("units", {
      societyId: society1Id,
      unitNumber: "101",
      block: "A",
      floor: 1,
      type: "2BHK",
      area: 950,
      tenantIds: [],
      monthlyMaintenanceAmount: 2500,
      createdAt: Date.now(),
    });

    const unit2 = await ctx.db.insert("units", {
      societyId: society1Id,
      unitNumber: "102",
      block: "A",
      floor: 1,
      type: "2BHK",
      area: 950,
      tenantIds: [],
      monthlyMaintenanceAmount: 2500,
      createdAt: Date.now(),
    });

    const unit3 = await ctx.db.insert("units", {
      societyId: society1Id,
      unitNumber: "201",
      block: "A",
      floor: 2,
      type: "3BHK",
      area: 1350,
      tenantIds: [],
      monthlyMaintenanceAmount: 3500,
      createdAt: Date.now(),
    });

    // 7. Owner for unit1
    const owner1Id = await ctx.db.insert("users", {
      clerkId: "seed_owner_1",
      email: "sharma@greenvalley.com",
      name: "Amit Sharma",
      role: "owner",
      societyId: society1Id,
      unitId: unit1,
      preferredLanguage: "hi",
      isActive: true,
      createdAt: Date.now(),
    });
    await ctx.db.patch(unit1, { ownerId: owner1Id });

    const owner2Id = await ctx.db.insert("users", {
      clerkId: "seed_owner_2",
      email: "mehta@greenvalley.com",
      name: "Sunita Mehta",
      role: "owner",
      societyId: society1Id,
      unitId: unit2,
      preferredLanguage: "gu",
      isActive: true,
      createdAt: Date.now(),
    });
    await ctx.db.patch(unit2, { ownerId: owner2Id });

    const owner3Id = await ctx.db.insert("users", {
      clerkId: "seed_owner_3",
      email: "iyer@greenvalley.com",
      name: "Suresh Iyer",
      role: "owner",
      societyId: society1Id,
      unitId: unit3,
      preferredLanguage: "ta",
      isActive: true,
      createdAt: Date.now(),
    });
    await ctx.db.patch(unit3, { ownerId: owner3Id });

    // 8. Tenant for unit1
    const tenant1Id = await ctx.db.insert("users", {
      clerkId: "seed_tenant_1",
      email: "rahul.tenant@example.com",
      name: "Rahul Verma",
      role: "tenant",
      societyId: society1Id,
      unitId: unit1,
      preferredLanguage: "en",
      isActive: true,
      createdAt: Date.now(),
    });
    await ctx.db.patch(unit1, { tenantIds: [tenant1Id] });

    // 9. Sample maintenance bills
    const currentMonth = new Date().toISOString().slice(0, 7);
    const dueDate = new Date();
    dueDate.setDate(15);

    for (const [unitId, ownerId] of [[unit1, owner1Id], [unit2, owner2Id], [unit3, owner3Id]]) {
      const unit = await ctx.db.get(unitId as any);
      await ctx.db.insert("maintenance", {
        unitId: unitId as any,
        societyId: society1Id,
        month: currentMonth,
        amount: unit?.monthlyMaintenanceAmount ?? 2500,
        dueDate: dueDate.getTime(),
        status: unitId === unit1 ? "paid" : "pending",
        paidOn: unitId === unit1 ? Date.now() - 86400000 : undefined,
        paidOffline: unitId === unit1 ? true : undefined,
        offlineNote: unitId === unit1 ? "Cash received" : undefined,
        createdAt: Date.now(),
      });
    }

    // 10. Sample complaints
    await ctx.db.insert("complaints", {
      societyId: society1Id,
      raisedBy: owner1Id,
      unitId: unit1,
      category: "plumbing",
      priority: "high",
      title: "Kitchen sink leak",
      description: "The kitchen sink has been leaking for 2 days. Water is dripping onto the floor cabinet.",
      status: "in_progress",
      attachments: [],
      assignedTo: admin1Id,
      createdAt: Date.now() - 2 * 86400000,
      updatedAt: Date.now() - 86400000,
    });

    await ctx.db.insert("complaints", {
      societyId: society1Id,
      raisedBy: tenant1Id,
      unitId: unit1,
      category: "noise",
      priority: "medium",
      title: "Loud music from unit 103",
      description: "Neighbor in unit 103 plays loud music after 11pm on weekdays.",
      status: "open",
      attachments: [],
      createdAt: Date.now() - 86400000,
      updatedAt: Date.now() - 86400000,
    });

    // 11. FAQs
    const faqData = [
      { category: "payments", question: "When is the maintenance due?", answer: "Maintenance is due by the 15th of every month. Late payments attract a penalty of ₹100/day after the 20th.", order: 1 },
      { category: "rules", question: "What are the parking rules?", answer: "Each flat is allotted one parking spot. Visitors may park in designated visitor slots only. No double parking.", order: 2 },
      { category: "amenities", question: "What are the gym timings?", answer: "Gym is open from 5:30 AM to 10:00 PM every day. Children below 16 must be accompanied by an adult.", order: 3 },
      { category: "general", question: "How do I report a maintenance issue?", answer: "Use the Complaints section in this app to file a complaint. You will receive WhatsApp updates on your complaint status.", order: 4 },
      { category: "policies", question: "Are pets allowed?", answer: "Yes, pets are allowed. Owners must ensure pets are vaccinated and do not create disturbance. Pets must be on a leash in common areas.", order: 5 },
    ];

    for (const faq of faqData) {
      await ctx.db.insert("faqs", {
        societyId: society1Id,
        category: faq.category as any,
        question: faq.question,
        answer: faq.answer,
        order: faq.order,
        isActive: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }

    // 12. Emergency contacts
    const emergencyData = [
      { name: "Fire Station Bandra", role: "Fire Department", phone: "101", category: "fire", order: 1 },
      { name: "Bandra Police Station", role: "Local Police", phone: "100", category: "police", order: 2 },
      { name: "Lilavati Hospital", role: "Nearest Hospital", phone: "+91 22 2675 1000", category: "hospital", order: 3 },
      { name: "Ramu Security", role: "Society Security Guard", phone: "+91 98765 11111", category: "security", order: 4 },
      { name: "Mohan Electrician", role: "On-call Electrician", phone: "+91 98765 22222", category: "electrician", order: 5 },
    ];

    for (const contact of emergencyData) {
      await ctx.db.insert("emergencyContacts", {
        societyId: society1Id,
        name: contact.name,
        role: contact.role,
        phone: contact.phone,
        category: contact.category as any,
        isGlobal: false,
        order: contact.order,
        createdAt: Date.now(),
      });
    }

    // 13. Vendors
    const vendorData = [
      { name: "Ramesh Plumbers", category: "plumber", phone: "+91 98765 33333", services: ["Pipe fitting", "Leak repair", "Drain cleaning"], notes: "Available 24x7 for emergencies" },
      { name: "Suresh Electrical Works", category: "electrician", phone: "+91 98765 44444", services: ["Wiring", "MCB", "AC wiring", "Fan installation"] },
      { name: "CoolTech AC Services", category: "ac_repair", phone: "+91 98765 55555", services: ["AC servicing", "Gas refill", "Installation"] },
      { name: "SpotlessClean", category: "cleaning", phone: "+91 98765 66666", services: ["Deep cleaning", "Sofa cleaning", "Post-construction"] },
    ];

    for (const vendor of vendorData) {
      await ctx.db.insert("vendors", {
        societyId: society1Id,
        name: vendor.name,
        category: vendor.category as any,
        phone: vendor.phone,
        services: vendor.services,
        avgRating: 4.2 + Math.random() * 0.7,
        reviewCount: Math.floor(Math.random() * 20) + 5,
        verified: Math.random() > 0.3,
        notes: vendor.notes,
        isActive: true,
        createdAt: Date.now(),
      });
    }

    // 14. Announcements
    await ctx.db.insert("announcements", {
      societyId: society1Id,
      authorId: admin1Id,
      title: "Water Supply Interruption — Tomorrow 9AM to 1PM",
      body: "Dear Residents, there will be a water supply interruption tomorrow (Wednesday) from 9 AM to 1 PM due to pipeline maintenance work by MCGM. Please store sufficient water in advance. We apologize for the inconvenience.",
      category: "urgent",
      pinned: true,
      pushViaWhatsapp: true,
      pushViaSms: true,
      createdAt: Date.now() - 3600000,
      updatedAt: Date.now() - 3600000,
    });

    await ctx.db.insert("announcements", {
      societyId: society1Id,
      authorId: admin1Id,
      title: "Diwali Celebration — 12th November",
      body: "Join us for the annual Diwali celebration in the society garden on 12th November at 7 PM. There will be rangoli, diyas, snacks and fireworks. Bring your family and friends!",
      category: "events",
      pinned: false,
      createdAt: Date.now() - 7 * 86400000,
      updatedAt: Date.now() - 7 * 86400000,
    });

    // 15. Message templates
    const templates = [
      { key: "complaint_filed", channel: "whatsapp", locale: "en", body: "Hi {{admin_name}}, a new complaint '{{title}}' ({{priority}}) has been filed by {{resident_name}} in Unit {{unit}}. Open the app to review.", msg91TemplateId: "complaint_filed_en" },
      { key: "payment_receipt", channel: "whatsapp", locale: "en", body: "Hi {{name}}, your maintenance payment of ₹{{amount}} for {{month}} has been received successfully. Payment ID: {{payment_id}}. Thank you!", msg91TemplateId: "payment_receipt_en" },
      { key: "payment_overdue", channel: "sms", locale: "en", body: "Dear {{name}}, your maintenance due of ₹{{amount}} for {{month}} is overdue. Pay now at {{payment_link}} to avoid late fees." },
      { key: "payment_receipt", channel: "email", locale: "en", subject: "Maintenance Payment Receipt — {{month}}", body: "<p>Hi {{name}},</p><p>Your maintenance payment of <strong>₹{{amount}}</strong> for {{month}} has been received.</p><p>Payment ID: {{payment_id}}<br>Method: {{method}}</p><p>Thank you for paying on time!</p>" },
      { key: "announcement_urgent", channel: "whatsapp", locale: "en", body: "🚨 URGENT — {{society_name}}: {{title}}. {{body}}", msg91TemplateId: "announcement_urgent_en" },
      { key: "complaint_filed", channel: "whatsapp", locale: "hi", body: "नमस्ते {{admin_name}}, यूनिट {{unit}} के निवासी {{resident_name}} द्वारा '{{title}}' ({{priority}}) की शिकायत दर्ज की गई है।", msg91TemplateId: "complaint_filed_hi" },
    ];

    for (const t of templates) {
      await ctx.db.insert("messageTemplates", {
        key: t.key,
        channel: t.channel as any,
        locale: t.locale,
        subject: t.subject,
        body: t.body,
        msg91TemplateId: t.msg91TemplateId,
        isActive: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }

    return {
      success: true,
      created: {
        societies: 2,
        admins: 2,
        owners: 3,
        tenants: 1,
        units: 3,
        maintenanceBills: 3,
        complaints: 2,
        faqs: 5,
        emergencyContacts: 5,
        vendors: 4,
        announcements: 2,
        templates: templates.length,
      },
    };
  },
});
