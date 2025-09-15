import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import { getTokenFromHeader } from "@/lib/getToken";
import Notification from "@/lib/models/Notification";

export async function POST(req) {
  await connectDb();
  const session = getTokenFromHeader(req);
  const { viewedUserId } = await req.json();

  if (!session || !viewedUserId) {
    return NextResponse.json({ success: false }, { status: 400 });
  }

  const viewer = await User.findById(session.id);
  if (!viewer) {
    return NextResponse.json({ success: false }, { status: 404 });
  }

  // Save notification to DB
  const notification = await Notification.create({
    user: viewedUserId,
    from: session.id,
    type: "profile_view",
    message: `${viewer.name || viewer.fullName || "Someone"} viewed your profile, would you like to send a text?`,
    read: false,
  });

  // Emit real-time notification via Socket.IO
  if (global.io) {
    global.io.to(viewedUserId).emit("profileViewed", {
      ...notification.toObject(),
    });
  }

  return NextResponse.json({ success: true });
}

export async function GET(req) {
  await connectDb();
  const session = getTokenFromHeader(req);
  if (!session) return NextResponse.json({ success: false }, { status: 401 });

  const notifications = await Notification.find({ user: session.id }).sort({ createdAt: -1 });
  const unread = notifications.filter(n => !n.read);
  const read = notifications.filter(n => n.read);

  return NextResponse.json({
    success: true,
    data: {
      unread,
      read,
    },
  });
}

export async function PATCH(req) {
  await connectDb();
  const session = getTokenFromHeader(req);
  if (!session) return NextResponse.json({ success: false }, { status: 401 });

  // Mark all as read
  await Notification.updateMany({ user: session.id, read: false }, { $set: { read: true } });

  return NextResponse.json({ success: true });
}