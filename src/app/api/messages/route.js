import { NextResponse } from 'next/server';
import { connectDb } from '@/lib/db';
import Message from '@/lib/models/Message';
import User from '@/lib/models/User'; // Assuming you might use this for user details, though not strictly needed for unread count here
import jwt from 'jsonwebtoken';

// Centralized JWT verification helper (extracted from your existing code)
async function verifyJwtToken(request) {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return { success: false, message: 'Authorization token missing or invalid.', status: 401 };
    }
    const token = authHeader.split(' ')[1];
    let userId;
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        userId = decoded.id || decoded.userId;
        if (!userId) {
            return { success: false, message: 'Invalid token: User ID missing.', status: 401 };
        }
        return { success: true, userId: userId.toString() }; // Return userId as string
    } catch (err) {
        console.error("JWT Verification Error:", err);
        const errorMessage = err.name === 'TokenExpiredError' ? 'Token expired.' : 'Invalid token.';
        return { success: false, message: `Authentication failed: ${errorMessage}`, status: 401 };
    }
}

export async function GET(request) {
    await connectDb(); // Connect to DB once

    const authResult = await verifyJwtToken(request);
    if (!authResult.success) {
        return NextResponse.json({ success: false, message: authResult.message }, { status: authResult.status });
    }
    const currentUserId = authResult.userId;

    const { pathname, searchParams } = new URL(request.url);

    // --- Handle GET /api/messages/unreadCount ---
    // If the path is exactly /api/messages/unreadCount, handle the unread count request
    if (pathname.endsWith('/api/messages/unreadCount')) {
        try {
            // Count total unread messages for the current user
            const totalUnreadCount = await Message.countDocuments({
                receiver: currentUserId,
                seen: false
            });

            // Also fetch unread counts per partner for the sidebar
            const unreadCountsPerPartner = await Message.aggregate([
                {
                    $match: {
                        receiver: currentUserId,
                        seen: false
                    }
                },
                {
                    $group: {
                        _id: "$sender", // Group by the sender of the unread messages
                        count: { $sum: 1 }
                    }
                }
            ]);

            // Format unreadCountsPerPartner into an easily accessible object
            const formattedUnreadCounts = {};
            unreadCountsPerPartner.forEach(item => {
                formattedUnreadCounts[item._id.toString()] = item.count;
            });

            return NextResponse.json({
                success: true,
                totalUnreadCount,
                unreadCountsPerPartner: formattedUnreadCounts
            }, { status: 200 });

        } catch (error) {
            console.error("Error fetching unread count:", error);
            return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
        }
    }

    // --- Handle GET /api/messages (for chat history) ---
    // This is your existing logic for fetching chat history for a specific partner
    const partnerId = searchParams.get('partnerId');
    const page = parseInt(searchParams.get('page') || '0', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const skip = page * limit;

    if (!partnerId) {
        return NextResponse.json({ success: false, message: 'Partner ID is required.' }, { status: 400 });
    }

    const sortedUserIds = [currentUserId, partnerId].sort();
    const roomId = `${sortedUserIds[0]}-${sortedUserIds[1]}`;

    try {
        const messages = await Message.find({ roomId })
            .sort({ timestamp: -1 }) // Sort by latest first for pagination (skip and limit from top)
            .skip(skip)
            .limit(limit)
            .lean();

        const totalMessagesInRoom = await Message.countDocuments({ roomId });
        const hasMore = (skip + messages.length) < totalMessagesInRoom;

        // --- New logic for allowed key ---
        const user = await User.findById(currentUserId);
        const isPremiumUser = user?.isPremiumUser;
        const sentCount = await Message.countDocuments({
            sender: currentUserId,
            receiver: partnerId,
            roomId
        });
        let allowed = true;
        if (!isPremiumUser && sentCount >= 1) {
            allowed = false;
        }

        return NextResponse.json({
            success: true,
            messages: messages.reverse(), // Reverse here to send oldest first to frontend for correct display
            hasMore: hasMore,
            allowed, // <--- add this
            currentPage: page,
            totalMessages: totalMessagesInRoom,
        });

    } catch (error) {
        console.error("Error fetching chat messages:", error);
        return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 });
    }
}

// You can keep other methods like POST, PUT, DELETE if they exist here.