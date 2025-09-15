// src/app/api/messages/unreadCounts/route.js
import { NextResponse } from 'next/server';
import { connectDb } from '../../../../lib/db'; // Adjust path as needed
import Message from '../../../../lib/models/Message'; // Adjust path as needed
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose'; // <-- ADD THIS LINE

export async function GET(request) {
  await connectDb();

  const authHeader = request.headers.get('authorization');
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return NextResponse.json({ success: false, message: 'Authentication required' }, { status: 401 });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const currentUserId = decoded.id || decoded.userId;

    if (!currentUserId) {
      return NextResponse.json({ success: false, message: 'Invalid token payload' }, { status: 401 });
    }

    // Aggregate unread messages for the current user, grouped by sender
    const unreadCounts = await Message.aggregate([
      {
        $match: {
          receiver: new mongoose.Types.ObjectId(currentUserId),
          seen: false,
        },
      },
      {
        $group: {
          _id: "$sender", // Group by sender to get count per partner
          count: { $sum: 1 },
        },
      },
    ]);

    // Format the result into an object { partnerId: count }
    const countsMap = unreadCounts.reduce((acc, item) => {
      acc[item._id.toString()] = item.count;
      return acc;
    }, {});

    return NextResponse.json({ success: true, data: countsMap }, { status: 200 });

  } catch (error) {
    console.error('Error fetching unread counts:', error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return NextResponse.json({ success: false, message: 'Invalid or expired token' }, { status: 401 });
    }
    return NextResponse.json({ success: false, message: 'Failed to fetch unread counts', error: error.message }, { status: 500 });
  }
}