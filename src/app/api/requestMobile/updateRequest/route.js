// pages/api/handle-mobile-request.js

import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import Notification from "@/lib/models/Notification";
import { getTokenFromHeader } from "@/lib/getToken";

export async function POST(req) {
  await connectDb();
  const session = getTokenFromHeader(req);
  const { id, action } = await req.json();

  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const user = await User.findById(session.id);
  if (!user) {
    return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
  }

  const request = user.mobileAccessRequests.find(
    (r) => r.id.toString() === id
  );

  if (request) {
    request.status = action;
    await user.save();

    // Send notification to the requester if approved or rejected
    if (action === "approved" || action === "rejected") {
      // Find the requester user
      const requesterUser = await User.findById(request.requesterId);
      const approverName = `${user.firstName} ${user.lastName}`;
      // Save notification
      const notification = await Notification.create({
        user: request.requesterId,
        from: user._id,
        type: "mobile_request_status",
        message: `${approverName} has ${action} your request to view their mobile number.`,
        read: false,
      });
      // Emit real-time notification
      if (global.io) {
        global.io.to(request.requesterId.toString()).emit("profileViewed", {
          ...notification.toObject(),
        });
      }
    }

    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ success: false, message: "Request not found" }, { status: 404 });
}
