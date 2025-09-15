import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import { NextResponse } from "next/server";
import { withCORS } from "@/lib/cors";

async function handler(req) {
  try {
    await connectDb();

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 10;
    const search = searchParams.get("search")?.trim() || "";

    const query = {};

    if (search) {
      const regex = new RegExp(search, "i");
      query.$or = [
        { firstName: regex },
        { lastName: regex },
        { email: regex },
        { "basicInfo.phone": regex },
      ];
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 })
      .select("firstName lastName email basicInfo.phone basicInfo.gender verified userId createdAt")
      .lean();

    return NextResponse.json({
      status: "success",
      totalCount: total, 
      data: users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { status: "error", message: "Failed to fetch users" },
      { status: 500 }
    );
  }
}

export const GET = withCORS(handler);
export const OPTIONS = withCORS(() => new Response(null, { status: 204 }));
