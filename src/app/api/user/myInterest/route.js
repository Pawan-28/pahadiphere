// // /api/user/myIntrest/route.js

// import { NextResponse } from "next/server";
// import { connectDb } from "@/lib/db";
// import User from "@/lib/models/User";
// import { getTokenFromHeader } from "@/lib/getToken";

// // GET → Fetch interests
// export async function GET(req) {
//   try {
//     await connectDb();
//     const token = getTokenFromHeader(req);
//     if (!token) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

//     const currentUser = await User.findById(token.id)
//       .populate({
//         path: "interests.interestedInMe",
//         select: "firstName lastName media basicInfo personalDetails",
//         strictPopulate: false,
//       })
//       .populate({
//         path: "interests.myInterests",
//         select: "firstName lastName media basicInfo personalDetails",
//         strictPopulate: false,
//       });

//     if (!currentUser) {
//       return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
//     }

//     return NextResponse.json({
//       success: true,
//       message: "Fetched interests successfully",
//       data: {
//         myInterests: currentUser.interests.myInterests,
//         interestedInMe: currentUser.interests.interestedInMe,
//       },
//     });
//   } catch (error) {
//     console.error("Get Interests Error:", error);
//     return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
//   }
// }

// // POST → Show interest in another user
// export async function POST(req) {
//   try {
//     await connectDb();
//     const token = getTokenFromHeader(req);
//     if (!token) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

//     const body = await req.json();
//     const { targetUserId } = body;

//     if (!targetUserId) {
//       return NextResponse.json({ success: false, message: "Target user ID is required" }, { status: 400 });
//     }

//     const currentUser = await User.findById(token.id);
//     const targetUser = await User.findById(targetUserId);

//     if (!targetUser) {
//       return NextResponse.json({ success: false, message: "Target user not found" }, { status: 404 });
//     }

//     // Prevent duplicate interest
//     if (!currentUser.interests.myInterests.includes(targetUserId)) {
//       currentUser.interests.myInterests.push(targetUserId);
//       targetUser.interests.interestedInMe.push(currentUser._id);
//       await currentUser.save();
//       await targetUser.save();
//     }

//     return NextResponse.json({ success: true, message: "Interest added successfully" });
//   } catch (error) {
//     console.error("Add Interest Error:", error);
//     return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
//   }
// }

// // DELETE → Remove interest
// export async function DELETE(req) {
//   try {
//     await connectDb();
//     const token = getTokenFromHeader(req);
//     if (!token) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

//     const body = await req.json();
//     const { targetUserId } = body;

//     if (!targetUserId) {
//       return NextResponse.json({ success: false, message: "Target user ID is required" }, { status: 400 });
//     }

//     const currentUser = await User.findById(token.id);
//     const targetUser = await User.findById(targetUserId);

//     if (!targetUser) {
//       return NextResponse.json({ success: false, message: "Target user not found" }, { status: 404 });
//     }

//     // Remove from both users' interest lists
//     currentUser.interests.myInterests = currentUser.interests.myInterests.filter(
//       id => id.toString() !== targetUserId
//     );
//     targetUser.interests.interestedInMe = targetUser.interests.interestedInMe.filter(
//       id => id.toString() !== currentUser._id.toString()
//     );

//     await currentUser.save();
//     await targetUser.save();

//     return NextResponse.json({ success: true, message: "Interest removed successfully" });
//   } catch (error) {
//     console.error("Remove Interest Error:", error);
//     return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
//   }
// }

// /api/user/myIntrest/route.js

import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import { getTokenFromHeader } from "@/lib/getToken";

// Utility to mask the first name
function maskFirstName(name) {
  if (!name || name.length <= 2) return name;
  return name.slice(0, 2) + '*'.repeat(name.length - 2);
}

// Format user objects by masking first name
function maskInterests(list) {
  return list.map(user => {
    const userObj = user.toObject();
    userObj.firstName = maskFirstName(userObj.firstName);
    return userObj;
  });
}

// GET → Fetch interests
export async function GET(req) {
  try {
    await connectDb();
    const token = getTokenFromHeader(req);
    if (!token) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const currentUser = await User.findById(token.id)
      .populate({
        path: "interests.interestedInMe",
        select: "firstName lastName media basicInfo personalDetails",
        strictPopulate: false,
      })
      .populate({
        path: "interests.myInterests",
        select: "firstName lastName media basicInfo personalDetails",
        strictPopulate: false,
      });

    if (!currentUser) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Fetched interests successfully",
      data: {
        myInterests: maskInterests(currentUser.interests.myInterests),
        interestedInMe: maskInterests(currentUser.interests.interestedInMe),
      },
    });
  } catch (error) {
    console.error("Get Interests Error:", error);
    return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
  }
}

// POST → Show interest in another user
export async function POST(req) {
  try {
    await connectDb();
    const token = getTokenFromHeader(req);
    if (!token) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { targetUserId } = body;

    if (!targetUserId) {
      return NextResponse.json({ success: false, message: "Target user ID is required" }, { status: 400 });
    }

    const currentUser = await User.findById(token.id);
    const targetUser = await User.findById(targetUserId);

    if (!targetUser) {
      return NextResponse.json({ success: false, message: "Target user not found" }, { status: 404 });
    }

    // Prevent duplicate interest
    if (!currentUser.interests.myInterests.includes(targetUserId)) {
      currentUser.interests.myInterests.push(targetUserId);
      targetUser.interests.interestedInMe.push(currentUser._id);
      await currentUser.save();
      await targetUser.save();
    }

    return NextResponse.json({ success: true, message: "Interest added successfully" });
  } catch (error) {
    console.error("Add Interest Error:", error);
    return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
  }
}

// DELETE → Remove interest
export async function DELETE(req) {
  try {
    await connectDb();
    const token = getTokenFromHeader(req);
    if (!token) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { targetUserId } = body;

    if (!targetUserId) {
      return NextResponse.json({ success: false, message: "Target user ID is required" }, { status: 400 });
    }

    const currentUser = await User.findById(token.id);
    const targetUser = await User.findById(targetUserId);

    if (!targetUser) {
      return NextResponse.json({ success: false, message: "Target user not found" }, { status: 404 });
    }

    // Remove from both users' interest lists
    currentUser.interests.myInterests = currentUser.interests.myInterests.filter(
      id => id.toString() !== targetUserId
    );
    targetUser.interests.interestedInMe = targetUser.interests.interestedInMe.filter(
      id => id.toString() !== currentUser._id.toString()
    );

    await currentUser.save();
    await targetUser.save();

    return NextResponse.json({ success: true, message: "Interest removed successfully" });
  } catch (error) {
    console.error("Remove Interest Error:", error);
    return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
  }
}
