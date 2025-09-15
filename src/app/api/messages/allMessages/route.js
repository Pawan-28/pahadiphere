import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import Message from "@/lib/models/Message";
import { withCORS } from "@/lib/cors";
import User from "@/lib/models/User";

async function handler(req) {
  try {
    await connectDb();

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 10;
    const search = searchParams.get("search")?.trim() || "";

    // Build query with search functionality
    let query = {};
    
    if (search) {
      // Only search in message content since user names are populated separately
      query.message = { $regex: search, $options: 'i' };
    }

    // Calculate skip value for pagination
    const skip = (page - 1) * limit;

    // Get total count for pagination
    const totalMessages = await Message.countDocuments(query);

    // Fetch messages with pagination
    const messages = await Message.find(query)
      .populate('sender', 'firstName lastName isPremiumUser')
      .populate('receiver', 'firstName lastName isPremiumUser')
      .sort({ timestamp: -1 }) // Sort by newest first
      .skip(skip)
      .limit(limit)
      .lean();

    // Transform messages to the required format
    const formattedMessages = messages.map(msg => ({
      senderId: msg.sender ? msg.sender._id.toString() : null,
      receiverId: msg.receiver ? msg.receiver._id.toString() : null,
      senderName: msg.sender ? `${msg.sender.firstName} ${msg.sender.lastName}` : 'Unknown User',
      receiverName: msg.receiver ? `${msg.receiver.firstName} ${msg.receiver.lastName}` : 'Unknown User',
      isReceiverPremium: msg.receiver ? msg.receiver.isPremiumUser : false,
      message: msg.message || '',
      imageUrl: msg.imageUrl || '',
      messageType: msg.messageType || 'text',
      date: msg.timestamp,
      roomId: msg.roomId,
      seen: msg.seen,
      seenAt: msg.seenAt
    }));

    // Calculate pagination info
    const totalPages = Math.ceil(totalMessages / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return NextResponse.json({
      success: true,
      data: formattedMessages,
      pagination: {
        currentPage: page,
        totalPages,
        totalMessages,
        limit,
        hasNextPage,
        hasPrevPage
      }
    });

  } catch (error) {
    console.error("Error fetching all messages:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch messages", error: error.message },
      { status: 500 }
    );
  }
}

export const GET = withCORS(handler);
export const OPTIONS = withCORS(() => new Response(null, { status: 204 }));
