import { NextResponse } from "next/server";
import crypto from "crypto";
import { ConvexHttpClient } from "convex/browser";
import { internal } from "../../../../../convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("x-razorpay-signature");

  if (!signature) {
    return new NextResponse("Missing signature", { status: 400 });
  }

  // Verify webhook signature using the payment's society webhook secret
  // In a real implementation, look up the society by the order's notes.societyId
  // and use their webhookSecret. Here we use a platform-level secret for simplicity.
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET ?? "";

  const expectedSignature = crypto
    .createHmac("sha256", webhookSecret)
    .update(body)
    .digest("hex");

  if (signature !== expectedSignature) {
    return new NextResponse("Invalid signature", { status: 400 });
  }

  const event = JSON.parse(body);

  if (event.event === "payment.captured") {
    const payment = event.payload.payment.entity;
    await convex.mutation(internal.payments.markPaid, {
      razorpayOrderId: payment.order_id,
      razorpayPaymentId: payment.id,
      method: payment.method,
    });
  }

  if (event.event === "payment.failed") {
    const payment = event.payload.payment.entity;
    await convex.mutation(internal.payments.markFailed, {
      razorpayOrderId: payment.order_id,
      failureReason: payment.error_description ?? payment.error_reason,
    });
  }

  return NextResponse.json({ success: true });
}
