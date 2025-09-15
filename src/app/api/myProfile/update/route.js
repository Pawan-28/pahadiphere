// import { NextResponse } from "next/server";
// import { connectDb } from "@/lib/ConnectDB";
// import User from "@/lib/models/User";
// import { getTokenFromHeader } from "@/lib/getToken";
// import deepmerge from "deepmerge";

// export async function PUT(req) {
//   try {
//     await connectDb();

//     const decoded = getTokenFromHeader(req);
//     if (!decoded || decoded.role !== "user") {
//       return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
//     }

//     const body = await req.json();
//     const { updateData } = body;

//     if (!updateData) {
//       return NextResponse.json({ success: false, message: "No data provided" }, { status: 400 });
//     }

//     const user = await User.findById(decoded._id);
//     if (!user) {
//       return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
//     }

//     // Deep merge new data into existing user data
//     const mergedData = deepmerge(user.toObject(), updateData);

//     // Ensure phone is never accidentally set to null
//     if (user.contact?.phone && !updateData?.contact?.phone) {
//       mergedData.contact.phone = user.contact.phone;
//     }

//     await User.findByIdAndUpdate(decoded._id, mergedData, { new: true });

//     return NextResponse.json({ success: true, message: "Profile updated successfully" });
//   } catch (err) {
//     console.error("Profile Update Error:", err);
//     return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
//   }
// }
