import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { getTokenFromHeader } from "@/lib/getToken";
import Notification from "@/lib/models/Notification";
import User from "@/lib/models/User";

export async function POST(req) {
  await connectDb();
  const session = getTokenFromHeader(req);
  const { targetUserId } = await req.json();

  if (!session)
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

  const requester = await User.findById(session.id);
  const targetUser = await User.findById(targetUserId);

  if (!targetUser || !requester)
    return NextResponse.json({ success: false }, { status: 404 });

  targetUser.mobileAccessRequests.push({
    requesterId: requester._id,
    requesterName: requester.fullName,
  });

  await targetUser.save();

  // Save notification to DB
  const notification = await Notification.create({
    user: targetUserId,
    from: session.id,
    type: "mobile_request",
    message: `${requester.firstName} ${requester.lastName} has requested for your mobile number.`,
    read: false,
  });

  // Emit real-time notification via Socket.IO
  if (global.io) {
    global.io.to(targetUserId).emit("profileViewed", {
      ...notification.toObject(),
    });
  }

  return NextResponse.json({ success: true });
}
