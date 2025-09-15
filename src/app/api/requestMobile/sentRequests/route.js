import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import { getTokenFromHeader } from "@/lib/getToken";

export async function GET(req) {
  await connectDb();
  const session = getTokenFromHeader(req);
  if (!session) return NextResponse.json({ success: false }, { status: 401 });

  // Find all users who have received a request from the current user
  const sentRequestsRaw = await User.find(
    { "mobileAccessRequests.requesterId": session.id },
    { mobileAccessRequests: 1, firstName: 1, lastName: 1, _id: 1 }
  );

  // Flatten the results to get only the requests sent by the current user
  let requests = [];
  sentRequestsRaw.forEach(user => {
    user.mobileAccessRequests.forEach(req => {
      if (req.requesterId && req.requesterId.toString() === session.id) {
        requests.push({
          _id: req._id,
          toUser: { _id: user._id, name: `${user.firstName} ${user.lastName}` },
          status: req.status,
          requestedAt: req.requestedAt,
        });
      }
    });
  });

  // Sort by requestedAt descending
  requests.sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt));

  return NextResponse.json(requests);
} 