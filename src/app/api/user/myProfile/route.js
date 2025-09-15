// // /app/api/user/myProfile/route.js
// import { NextResponse } from "next/server";
// import { connectDb } from "@/lib/db";
// import User from "@/lib/models/User";
// import { getTokenFromHeader } from "@/lib/getToken";

// // GET method to fetch user profile
// export async function GET(req) {
//   try {
//     await connectDb();

//     const token = getTokenFromHeader(req);
//     if (!token) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Unauthorized: Token missing or invalid",
//           data: null,
//         },
//         { status: 401 }
//       );
//     }

//     const user = await User.findById(token.id).select("-password");

//     if (!user) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "User not found",
//           data: null,
//         },
//         { status: 404 }
//       );
//     }

//     return NextResponse.json({
//       success: true,
//       message: "User profile fetched successfully",
//       data: user,
//     });
//   } catch (error) {
//     console.error("Error in getMyProfile API: ", error);
//     return NextResponse.json(
//       {
//         success: false,
//         message: "Internal server error",
//         data: null,
//       },
//       { status: 500 }
//     );
//   }
// }

// // PUT method to update user profile
// export async function PUT(req) {
//   try {
//     await connectDb();

//     const token = getTokenFromHeader(req);
//     if (!token) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Unauthorized: Token missing or invalid",
//           data: null,
//         },
//         { status: 401 }
//       );
//     }

//     const body = await req.json();
//     const { updateData } = body;

//     if (!updateData) {
//       return NextResponse.json(
//         { success: false, message: "No update data provided" },
//         { status: 400 }
//       );
//     }

//     // Validation for partnerPreferences.ageRange
//     if (
//       updateData.partnerPreferences?.ageRange &&
//       (!updateData.partnerPreferences.ageRange.min ||
//         !updateData.partnerPreferences.ageRange.max)
//     ) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Age range must have both min and max values",
//         },
//         { status: 400 }
//       );
//     }

//     // Validation for partnerPreferences.heightRange (in feet and inches)
//     if (updateData.partnerPreferences?.heightRange) {
//   const min = updateData.partnerPreferences.heightRange.min;
//   const max = updateData.partnerPreferences.heightRange.max;

//   if (
//     !min ||
//     typeof min.feet !== "number" ||
//     typeof min.inches !== "number" ||
//     !max ||
//     typeof max.feet !== "number" ||
//     typeof max.inches !== "number"
//   ) {
//     return NextResponse.json(
//       {
//         success: false,
//         message:
//           "Height range must have both min and max with feet and inches values",
//       },
//       { status: 400 }
//     );
//   }
// }

//     // Validate the personalDetails.height (feet and inches)
//     if (
//       updateData.personalDetails?.height &&
//       (!updateData.personalDetails.height.feet ||
//         !updateData.personalDetails.height.inches)
//     ) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Personal height must have both feet and inches values",
//         },
//         { status: 400 }
//       );
//     }

//     // Validate the age (if directly updating it)
//     if (
//       updateData.basicInfo?.age &&
//       (isNaN(updateData.basicInfo.age) || updateData.basicInfo.age <= 0)
//     ) {
//       return NextResponse.json(
//         { success: false, message: "Invalid age value" },
//         { status: 400 }
//       );
//     }

//     // Update the user profile using the update data provided
//     const updatedUser = await User.findByIdAndUpdate(
//       token.id,
//       {
//         $set: {
//           ...updateData,
//           basicInfo: updateData.basicInfo || {},
//           personalDetails: updateData.personalDetails || {},
//           educationCareer: updateData.educationCareer || {},
//           familyDetails: updateData.familyDetails || {},
//           aboutMe: updateData.aboutMe || "",
//           locationContact: updateData.locationContact || {},
//           partnerPreferences: updateData.partnerPreferences || {},
//           media: updateData.media || {},
//         },
//       },
//       { new: true }
//     ).select("-password");

//     if (!updatedUser) {
//       return NextResponse.json(
//         { success: false, message: "User not found" },
//         { status: 404 }
//       );
//     }

//     return NextResponse.json({
//       success: true,
//       message: "Profile updated successfully",
//       data: updatedUser,
//     });
//   } catch (error) {
//     console.error("Error in updateMyProfile API: ", error);
//     return NextResponse.json(
//       {
//         success: false,
//         message: "Internal server error",
//         data: null,
//       },
//       { status: 500 }
//     );
//   }
// }

// /app/api/user/myProfile/route.js
import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import { getTokenFromHeader } from "@/lib/getToken";
import { withCORS } from "@/lib/cors";
import bcrypt from "bcryptjs";

// GET method to fetch user profile (for the logged-in user)
async function getHandler(req) {
  try {
    await connectDb();

    const token = getTokenFromHeader(req);
    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Token missing or invalid", data: null },
        { status: 401 }
      );
    }

    const user = await User.findById(token.id).select("-password");
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found", data: null },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "User profile fetched successfully",
      data: user,
    });
  } catch (error) {
    console.error("Error in getMyProfile API:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error", data: null },
      { status: 500 }
    );
  }
}

// PUT method to update profile (by user or admin)


async function putHandler(req) {
  try {
    await connectDb();

    const token = getTokenFromHeader(req);
    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Token missing or invalid", data: null },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { updateData, userId: bodyUserId } = body;

    if (!updateData) {
      return NextResponse.json(
        { success: false, message: "No update data provided" },
        { status: 400 }
      );
    }

    const isAdmin = token.role === "admin";
    const targetUserId = isAdmin ? bodyUserId : token.id;

    if (!targetUserId) {
      return NextResponse.json(
        { success: false, message: "User ID is required" },
        { status: 400 }
      );
    }

    // --- Existing validations here ---

    // Handle password hashing if password update is requested
    if (updateData.password) {
      if (typeof updateData.password !== "string" || updateData.password.length < 6) {
        return NextResponse.json(
          { success: false, message: "Password must be at least 6 characters long" },
          { status: 400 }
        );
      }

      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(updateData.password, saltRounds);
      updateData.password = hashedPassword;
    }

    // Proceed with user update
    const updatedUser = await User.findByIdAndUpdate(
      targetUserId,
      {
        $set: {
          ...updateData,
          basicInfo: updateData.basicInfo || {},
          personalDetails: updateData.personalDetails || {},
          educationCareer: updateData.educationCareer || {},
          familyDetails: updateData.familyDetails || {},
          aboutMe: updateData.aboutMe || "",
          locationContact: updateData.locationContact || {},
          partnerPreferences: updateData.partnerPreferences || {},
          media: updateData.media || {},
          // password will be included if it exists in updateData
        },
      },
      { new: true }
    ).select("-password"); // exclude password in the response

    if (!updatedUser) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error("Error in updateMyProfile API:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error", data: null },
      { status: 500 }
    );
  }
}

// OPTIONS preflight (required for CORS support)
function optionsHandler() {
  return new NextResponse(null, { status: 204 });
}

// Export with CORS wrapper
export const GET = withCORS(getHandler);
export const PUT = withCORS(putHandler);
export const OPTIONS = withCORS(optionsHandler);

