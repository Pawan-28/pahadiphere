
import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import Notification from "@/lib/models/Notification";
import { getTokenFromHeader } from "@/lib/getToken";

export async function GET(req) {
  await connectDb();
  const session = getTokenFromHeader(req);
  if (!session) return NextResponse.json({ success: false }, { status: 401 });

  // Fetch only the latest 20 notifications, sorted by createdAt descending
  const notifications = await Notification.find({ user: session.id })
    .sort({ createdAt: -1 })
    .limit(20);

  return NextResponse.json({
    success: true,
    data: notifications, // flat array
  });
}

