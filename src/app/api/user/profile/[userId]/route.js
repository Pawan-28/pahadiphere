import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { connectDb } from '@/lib/db'; // Correct path to your DB connection
import User from '@/lib/models/User'; // Correct path to your User model

// Assuming you have a JWT_SECRET in your .env file
const JWT_SECRET = process.env.JWT_SECRET;

// Middleware to protect routes (basic implementation for API routes)
async function authenticateToken(request) {
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
        return { error: 'Authentication required', status: 401 };
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
        return { error: 'Token not provided', status: 401 };
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        // Attach user info to the request object (or a new object to pass along)
        return { decodedUser: decoded, error: null, status: null };
    } catch (err) {
        return { error: 'Invalid or expired token', status: 403 };
    }
}


export async function GET(request, { params }) {
    await connectDb(); // Connect to your database

    // Basic Authentication Check
    const authResult = await authenticateToken(request);
    if (authResult.error) {
        return NextResponse.json({ success: false, message: authResult.error }, { status: authResult.status });
    }
    const currentUser = authResult.decodedUser; // The user making the request

    const { userId } = params; // Get userId from the URL path

    if (!userId) {
        return NextResponse.json({ success: false, message: 'User ID is required' }, { status: 400 });
    }

    try {
        const user = await User.findById(userId)
            .select(
                'firstName lastName email basicInfo.phone basicInfo.dob locationContact.city locationContact.nativePlace media.images media.selectedImageIndex'
            ) // Corrected fields to select based on your schema
            .lean(); // Use .lean() for faster query performance as we are not modifying the document

        if (!user) {
            return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
        }

        // Manually construct the profileImage and name from nested fields
        const profileImage = user.media?.images && user.media.selectedImageIndex !== undefined
            ? user.media.images[user.media.selectedImageIndex]
            : null; // Or a default placeholder if no image

        const name = user.firstName && user.lastName
            ? `${user.firstName} ${user.lastName}`
            : user.firstName || user.lastName || "Unknown User"; // Fallback name

        // Reconstruct the data object to match what the frontend expects
        // (i.e., `name`, `profileImage`, `phone` directly at top level)
        const userDataForFrontend = {
            _id: user._id,
            name: name,
            profileImage: profileImage,
            email: user.email,
            phone: user.basicInfo?.phone, // Optional chaining in case basicInfo is missing
            city: user.locationContact?.city,
            nativePlace: user.locationContact?.nativePlace,
            dob: user.basicInfo?.dob,
            // Add any other top-level fields your frontend expects
        };

        return NextResponse.json({ success: true, data: userDataForFrontend }, { status: 200 });

    } catch (error) {
        console.error('Error fetching user profile:', error);
        return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
    }
}