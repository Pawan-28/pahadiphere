// /app/api/admin/searchUser/route.js
import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import { verifyAdminToken } from "@/lib/verifyAdminToken";
import { withCORS } from "@/lib/cors";

async function handler(req) {
  if (req.method !== "GET") {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
  }

  await connectDb();

  const isAdmin = await verifyAdminToken(req);
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const input = req.nextUrl.searchParams.get("input");

  if (!input) {
    return NextResponse.json(
      { error: "Missing input query parameter." },
      { status: 400 }
    );
  }

  try {
    const user = await User.findOne({
      $or: [
        { userId: input },
        { "basicInfo.phone": input }
      ]
    });

    if (!user) {
      return NextResponse.json({ data: [] });
    }

    return NextResponse.json({ data: [user] });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export const GET = withCORS(handler);
export const OPTIONS = withCORS(() => new Response(null, { status: 204 }));
