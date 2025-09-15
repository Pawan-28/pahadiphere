// src/app/api/messages/markAsSeen/route.js
import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import Message from "@/lib/models/Message";
import { getTokenFromHeader } from "@/lib/getToken";
import mongoose from "mongoose";

export const POST = async (req) => {
  try {
    await connectDb(); // Database se connect karein

    // Token se current user ID extract karein
    const token = getTokenFromHeader(req);
    if (!token || !token.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    const currentUserId = new mongoose.Types.ObjectId(token.id);

    // Request body se partner ID lein
    const { partnerId } = await req.json();

    // Partner ID validate karein
    if (!partnerId || !mongoose.Types.ObjectId.isValid(partnerId)) {
      return NextResponse.json(
        { success: false, message: "Invalid partner ID provided." },
        { status: 400 }
      );
    }
    const partnerObjectId = new mongoose.Types.ObjectId(partnerId);

    // Database mein messages ko 'seen' mark karein
    // Un messages ko target karein jo current user ne receive kiye hain,
    // partner se aaye hain, aur abhi 'seen: false' hain.
    const result = await Message.updateMany(
      {
        sender: partnerObjectId,    // Messages jo is partner ne bheje hain
        receiver: currentUserId,    // Current user ko receive hue hain
        seen: false,                // Aur jo abhi unread hain
      },
      {
        $set: { seen: true, seenAt: new Date() } // 'seen' ko true aur 'seenAt' timestamp set karein
      }
    );

    console.log(`[MarkAsSeen API] Marked ${result.modifiedCount} messages as seen for user ${currentUserId} from partner ${partnerId}`);

    return NextResponse.json(
      { success: true, message: "Messages marked as seen.", modifiedCount: result.modifiedCount },
      { status: 200 }
    );

  } catch (error) {
    console.error("Error marking messages as seen:", error);
    return NextResponse.json(
      { success: false, message: "Failed to mark messages as seen." },
      { status: 500 }
    );
  }
};