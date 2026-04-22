import { NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { internal } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(req: Request) {
  const body = await req.json();

  // MSG91 delivery status webhook
  // Payload varies — handle both SMS and WhatsApp delivery updates
  const { msgId, status, requestId } = body;

  // Map MSG91 status to our status
  const statusMap: Record<string, string> = {
    delivered: "delivered",
    read: "read",
    failed: "failed",
    sent: "sent",
  };

  const mappedStatus = statusMap[status?.toLowerCase()] ?? "sent";

  // In production: look up notification by providerMessageId and update
  // For now, just log the delivery event
  console.log("MSG91 webhook:", { msgId, status, requestId, mappedStatus });

  return NextResponse.json({ success: true });
}
