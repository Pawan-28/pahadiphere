import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import { getTokenFromHeader } from "@/lib/getToken";

export async function GET(req) {
  await connectDb();
  const session = getTokenFromHeader(req);

  if (!session) {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const user = await User.findById(session.id);

  return NextResponse.json(user.mobileAccessRequests || []);
}
