# SocietyOS — Multi-Society Management Platform

A multi-tenant web application for residential society management built with Next.js 14, Convex, Clerk, and Razorpay.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) + TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Backend | Convex (real-time database + serverless functions) |
| Auth | Clerk (JWT-based, Convex-native integration) |
| Payments | Razorpay (UPI/cards/netbanking/wallet) |
| SMS + WhatsApp | MSG91 |
| Email | Resend |
| i18n | next-intl (8 Indian languages) |
| Deploy | Vercel + Convex Cloud |

## Features

- **Multi-society**: Super admin manages all societies; each society admin manages their own
- **Maintenance**: Auto-generate monthly bills, track dues, mark offline paid, Razorpay online payments
- **Complaints**: File with categories/priority, photo attachments, comment thread, real-time status updates
- **Announcements**: Pinnable notices with optional WhatsApp/SMS push
- **FAQ**: Searchable, categorized, admin-editable
- **Emergency Contacts**: Click-to-call on mobile
- **Vendor Directory**: Ratings, verified badge, category filters
- **Notifications**: MSG91 (SMS + WhatsApp), Resend (email), in-app real-time
- **8 Languages**: English, Hindi, Marathi, Tamil, Telugu, Kannada, Gujarati, Bengali

## Local Setup

### Prerequisites
- Node.js 18+
- Convex account (convex.dev)
- Clerk account (clerk.com)
- Razorpay test account (razorpay.com)
- MSG91 account (msg91.com)
- Resend account (resend.com)

### 1. Clone & Install

```bash
git clone <repo-url>
cd Mahesh
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env.local` and fill in all values:

```bash
cp .env.example .env.local
```

### 3. Convex Setup

```bash
npx convex dev
```

This will:
- Create a new Convex project (or link to existing)
- Auto-generate `convex/_generated/` files
- Start watching for schema/function changes

### 4. Clerk Setup

1. Create a new application at [clerk.com](https://clerk.com)
2. Enable **Email**, **Google**, and **Phone** sign-in methods
3. Create a **JWT Template** named `convex`:
   - Go to JWT Templates → New template → Convex
   - Add claim: `convexRoleKey` mapped to `user.public_metadata.role`
4. Configure webhooks:
   - Endpoint: `https://your-domain.com/api/clerk/webhook`
   - Events: `user.created`, `user.updated`
5. Copy keys to `.env.local`

### 5. Seed Super Admin

After Convex dev is running, run the seed mutation to create your super admin. In the Convex dashboard:

```
internal.users.seedSuperAdmin({
  clerkId: "your_clerk_user_id",
  email: "your@email.com", 
  name: "Your Name"
})
```

Or run the full seed:
```
internal.seed.seedDatabase({
  superAdminClerkId: "your_clerk_user_id",
  superAdminEmail: "your@email.com"
})
```

### 6. Razorpay Setup

1. Create a [Razorpay test account](https://razorpay.com)
2. Get test API keys from Dashboard → Settings → API Keys
3. Society admin adds their Razorpay keys at `/admin/payment-settings`
4. Configure webhook in Razorpay:
   - URL: `https://your-domain.com/api/razorpay/webhook`
   - Events: `payment.captured`, `payment.failed`

### 7. MSG91 Setup

**DLT Registration (mandatory for India SMS):**
1. Register with a telecom operator's DLT portal (Jio, Airtel, Vi, BSNL)
2. Register your entity and sender ID (e.g., `SOCOSM`)
3. Submit and get approval for each SMS template

**WhatsApp Business API:**
1. Register at MSG91 → WhatsApp
2. Submit templates for approval (can take 1-3 business days):
   - `complaint_filed` — notify admin when complaint raised
   - `payment_receipt` — confirm payment to owner
   - `payment_overdue` — overdue reminder
   - `announcement_urgent` — urgent society announcement
   - `otp` — tenant invitation OTP

**Template payloads** (see `convex/seed.ts` → `messageTemplates` section for examples):
```
complaint_filed: "Hi {{1}}, a new complaint '{{2}}' has been filed by {{3}}..."
payment_receipt: "Hi {{1}}, your payment of ₹{{2}} for {{3}} received. ID: {{4}}"
payment_overdue: "Dear {{1}}, maintenance ₹{{2}} for {{3}} is overdue. Pay: {{4}}"
```

### 8. Resend Setup

1. Create account at [resend.com](https://resend.com)
2. Add and verify your sending domain
3. Copy API key to `RESEND_API_KEY`
4. Set `RESEND_FROM_EMAIL=noreply@yourdomain.com`

### 9. Run Locally

```bash
# Terminal 1: Convex dev server
npx convex dev

# Terminal 2: Next.js dev server
npm run dev
```

Visit `http://localhost:3000` → auto-redirects to `/en`

## Deployment

### Vercel

1. Push to GitHub
2. Import project in Vercel
3. Add all environment variables from `.env.local`
4. Deploy

### Convex Production

```bash
npx convex deploy
```

### Environment Variables on Vercel

Required variables:
```
NEXT_PUBLIC_CONVEX_URL
CONVEX_DEPLOY_KEY
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
CLERK_SECRET_KEY
CLERK_WEBHOOK_SECRET
CLERK_JWT_ISSUER_DOMAIN
ENCRYPTION_KEY
MSG91_AUTH_KEY
MSG91_SENDER_ID
MSG91_WHATSAPP_INTEGRATED_NUMBER
RESEND_API_KEY
RESEND_FROM_EMAIL
RAZORPAY_WEBHOOK_SECRET
```

## Route Structure

```
/                          Landing page
/[locale]/sign-in          Clerk sign-in
/[locale]/sign-up          Clerk sign-up
/[locale]/onboarding       Language selection

/[locale]/super-admin      Super admin dashboard
  /societies               List + create + manage societies
  /users                   All users, role assignment
  /payments                Platform-wide payment log
  /notifications           Notification delivery log
  /templates               Edit MSG91 templates per locale
  /data                    Bulk CSV export/import
  /analytics               Platform metrics

/[locale]/admin            Society admin dashboard
  /members                 Invite + manage residents
  /units                   Add + manage flats
  /maintenance             Generate bills, mark offline paid
  /payment-settings        Society Razorpay keys
  /complaints              Review + update complaint queue
  /faqs                    Manage FAQ content
  /emergency               Manage emergency contacts
  /vendors                 Manage vendor directory
  /announcements           Post notices (with WhatsApp/SMS)
  /broadcast               One-off WhatsApp/SMS blast

/[locale]/dashboard        Owner/tenant dashboard
  /maintenance             My bills + Pay Now (Razorpay)
  /payments                My payment history
  /complaints              File + track complaints
  /faqs                    Browse
  /emergency               Emergency contacts
  /vendors                 Vendor directory
  /announcements           Society notices
  /profile                 Language + notification prefs

/api/razorpay/webhook      Razorpay payment events
/api/msg91/webhook         MSG91 delivery status
/api/clerk/webhook         Clerk user created/updated
/api/export                Excel data export (super admin)
```

## User Roles

| Role | Access |
|---|---|
| `super_admin` | Full platform access, create societies, assign roles |
| `society_admin` | Manage own society, generate bills, manage complaints |
| `owner` | Pay maintenance, file complaints, view own data |
| `tenant` | File complaints, browse directory |

## India Compliance Notes

- **DLT**: All transactional SMS require DLT-registered templates. Promotional SMS have additional restrictions.
- **WhatsApp**: All outbound WhatsApp messages (outside 24h session) must use MSG91-approved templates.
- **Razorpay**: PCI-DSS compliant. Never store card details. Store only payment ID + method.
- **Data Residency**: Convex Cloud is US-based. For clients requiring India data residency, self-hosted Convex on AWS Mumbai (ap-south-1) is possible but not configured here.

## Post-Deploy Checklist

- [ ] DLT entity registration completed
- [ ] DLT sender ID `SOCOSM` approved
- [ ] All SMS templates DLT-approved
- [ ] WhatsApp templates approved in MSG91
- [ ] Razorpay live keys activated (KYC complete)
- [ ] Clerk webhook URL set to production domain
- [ ] Razorpay webhook URL set to production domain
- [ ] `ENCRYPTION_KEY` set to a secure 32-byte random value (not the placeholder)
- [ ] Seed script run for super admin
- [ ] Test end-to-end: signup → society creation → unit → member invite → maintenance bill → payment

## Extending the Platform

### Adding a New Language

1. Add locale to `src/i18n/routing.ts`
2. Create `messages/{locale}.json` with all translation keys
3. Add locale to `next-intl` config

### Adding Payment Splits (Razorpay Route)

Each society using their own Razorpay account already achieves fund segregation. For platform fee deduction:
- Upgrade to Razorpay Route
- Create a marketplace account
- Deduct platform fee before settling to society's linked account

### Self-Hosted Convex

For India data residency:
```bash
# Deploy Convex self-hosted on AWS Mumbai
# Refer: https://stack.convex.dev/self-hosted
```
