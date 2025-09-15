// src/app/api/user/chatPartners/route.js
import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import Message from "@/lib/models/Message";
import { getTokenFromHeader } from "@/lib/getToken";
import mongoose from "mongoose"; // mongoose import hona zaroori hai

export const GET = async (req) => {
  try {
    await connectDb();

    const token = getTokenFromHeader(req);
    if (!token || !token.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    // *** YAHAN PAR CHANGE KAREIN ***
    // currentUserId ko shuru mein hi ObjectId mein convert karein
    const currentUserId = new mongoose.Types.ObjectId(token.id);

    const chatPartners = await Message.aggregate([
      {
        $match: {
          $or: [
            // Ab currentUserId already ObjectId hai, toh dobara convert karne ki zaroorat nahi
            { sender: currentUserId },
            { receiver: currentUserId },
          ],
        },
      },
      {
        $sort: { timestamp: -1 },
      },
      {
        $group: {
          _id: {
            $cond: {
              // Ab currentUserId already ObjectId hai
              if: { $eq: ["$sender", currentUserId] },
              then: "$receiver",
              else: "$sender",
            },
          },
          lastMessage: { $first: "$message" },
          lastMessageType: { $first: "$messageType" },
          lastMessageTimestamp: { $first: "$timestamp" },
          roomId: { $first: "$roomId" },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "partnerDetails",
        },
      },
      {
        $unwind: {
          path: "$partnerDetails",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $lookup: {
          from: "messages",
          let: { partnerId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    // *** YAHAN PAR BHI currentUserId ObjectId hona chahiye ***
                    { $eq: ["$receiver", currentUserId] }, // Ab currentUserId ObjectId hai
                    { $eq: ["$sender", "$$partnerId"] },
                    { $eq: ["$seen", false] }
                  ]
                }
              }
            },
            {
              $count: "unreadCount"
            }
          ],
          as: "unreadMessages"
        }
      },
      {
        $addFields: {
          unreadCount: { $ifNull: [{ $arrayElemAt: ["$unreadMessages.unreadCount", 0] }, 0] }
        }
      },
      {
        $project: {
          _id: "$_id",
          name: {
            $cond: {
              if: { $and: ["$partnerDetails", "$partnerDetails.firstName", "$partnerDetails.lastName"] },
              then: { $concat: ["$partnerDetails.firstName", " ", "$partnerDetails.lastName"] },
              else: "Unknown User"
            }
          },
          image: {
            $cond: {
              if: {
                $and: [
                  "$partnerDetails.media",
                  { $isArray: "$partnerDetails.media.images" },
                  { $gt: [{ $size: "$partnerDetails.media.images" }, 0] },
                  { $gte: ["$partnerDetails.media.selectedImageIndex", 0] },
                  { $lt: ["$partnerDetails.media.selectedImageIndex", { $size: "$partnerDetails.media.images" }] }
                ]
              },
              then: { $arrayElemAt: ["$partnerDetails.media.images", "$partnerDetails.media.selectedImageIndex"] },
              else: null
            }
          },
          lastMessage: "$lastMessage",
          lastMessageType: "$lastMessageType",
          lastMessageTimestamp: "$lastMessageTimestamp",
          roomId: "$roomId",
          unreadCount: "$unreadCount" // Ye line pehle se sahi hai
        },
      },
      {
        $sort: { lastMessageTimestamp: -1 },
      },
    ]);

    console.log("Aggregated Chat Partners Data:", JSON.stringify(chatPartners, null, 2));

    return NextResponse.json(
      { success: true, data: chatPartners },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching chat partners:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch chat partners." },
      { status: 500 }
    );
  }
};