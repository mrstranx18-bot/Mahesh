import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../convex/_generated/api";
import * as XLSX from "xlsx";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function GET(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return new NextResponse("Unauthorized", { status: 401 });

  const searchParams = req.nextUrl.searchParams;
  const type = searchParams.get("type") ?? "users";
  const societyId = searchParams.get("societyId");

  const user = await convex.query(api.users.getMe);
  if (!user || user.role !== "super_admin") {
    return new NextResponse("Forbidden", { status: 403 });
  }

  let data: Record<string, unknown>[] = [];
  let sheetName = type;

  switch (type) {
    case "users": {
      const users = await convex.query(api.users.listAll, {});
      data = users.map((u) => ({
        Name: u.name,
        Email: u.email,
        Phone: u.phone ?? "",
        Role: u.role,
        Society: u.societyId ?? "",
        Language: u.preferredLanguage,
        Active: u.isActive ? "Yes" : "No",
        "Joined At": new Date(u.createdAt).toLocaleDateString("en-IN"),
      }));
      break;
    }
    default:
      data = [];
  }

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buf, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${type}_export.xlsx"`,
    },
  });
}
