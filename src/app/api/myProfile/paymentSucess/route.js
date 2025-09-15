// /app/api/user/upgrade/route.js
import { NextResponse } from "next/server";
import User from "@/lib/models/User";
import { getTokenFromHeader } from "@/lib/getToken";
import { connectDb } from "@/lib/db";

export async function PUT(req) {
  try {
    await connectDb();

    const decoded = getTokenFromHeader(req);
    if (!decoded || decoded.role !== "user") {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findById(decoded._id);
    if (!user) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    user.isPremiumUser = true;
    await user.save();

    return NextResponse.json({ success: true, message: "User upgraded to Premium" });
  } catch (err) {
    console.error("Premium Upgrade Error:", err);
    return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
  }
}
