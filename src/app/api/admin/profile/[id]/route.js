import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import { verifyAdminToken } from "@/lib/verifyAdminToken";
import { withCORS } from "@/lib/cors";
import { NextResponse } from "next/server";

// DELETE /api/admin/profile/[id]
export const DELETE = withCORS(async (req, { params }) => {
  await connectDb();

  const isAdmin = await verifyAdminToken(req);
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;

  try {
    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "User deleted successfully" }, { status: 200 });
  } catch (err) {
    console.error("Error deleting user:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
});

// CORS Preflight Handler
export const OPTIONS = withCORS(() => new Response(null, { status: 204 }));
