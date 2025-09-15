import { connectDb } from "@/lib/db";
import { getTokenFromHeader } from "@/lib/getToken";
import Notification from "@/lib/models/Notification";
import { NextResponse } from "next/server";

export async function PATCH(req) {
    await connectDb();
    const session = getTokenFromHeader(req);
    if (!session) return NextResponse.json({ success: false }, { status: 401 });
  
    // Mark all as read
    await Notification.updateMany({ user: session.id, read: false }, { $set: { read: true } });
  
    return NextResponse.json({ success: true });
  }