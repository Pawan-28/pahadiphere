import { NextResponse } from "next/server";
import User from "@/lib/models/User";
import { connectDb } from "@/lib/db";
import { StandardCheckoutClient, Env } from "pg-sdk-node";

const dev = process.env.NODE_ENV !== "production";
const port = process.env.PORT || 3000;

const clientId = process.env.NEXT_PUBLIC_PHONEPE_CLIENT_ID;
const clientSecret = process.env.NEXT_PUBLIC_PHONEPE_CLIENT_SECRET;
const clientVersion = 1; //insert your client version here
const env = Env[process.env.NEXT_PUBLIC_PHONEPE_ENV];

const client = StandardCheckoutClient.getInstance(
  clientId,
  clientSecret,
  clientVersion,
  env
);

// More reliable URL construction
const getHostPort = () => {
  if (dev) {
    return `http://localhost:${port}`;
  }
  // For production, try to get from environment or use a fallback
  const serverUrl =
    process.env.NEXT_PUBLIC_DEV_SERVER ||
    process.env.VERCEL_URL ||
    process.env.NEXT_PUBLIC_SERVER;
  if (serverUrl) {
    return `https://${serverUrl}`;
  }
  // Fallback for development
  return `http://localhost:${port}`;
};

export async function GET(req) {
  try {
    const searchParam = req.nextUrl.searchParams;
    const merchantTransectionId = searchParam.get("id");
    const userId = searchParam.get("userId");

    // Validate required parameters
    if (!merchantTransectionId || !userId) {
      console.error("Missing required parameters:", {
        merchantTransectionId,
        userId,
      });
      return NextResponse.redirect(`${getHostPort()}/payment?error=invalid_params`, {
        status: 301,
      });
    }

    // Await the getOrderStatus call
    const response = await client.getOrderStatus(merchantTransectionId);
    console.log("Payment status response:", response);

    const hostPort = getHostPort();

    // Handle different payment states
    switch (response.state) {
      case "COMPLETED":
        try {
          await connectDb();
          await User.findByIdAndUpdate(userId, { isPremiumUser: true });
          console.log("User updated to premium:", userId);
          return NextResponse.redirect(`${hostPort}/home?premium=1`, {
            status: 301,
          });
        } catch (dbError) {
          console.error("Database error:", dbError);
          return NextResponse.redirect(`${hostPort}/payment?error=db_error`, {
            status: 301,
          });
        }
        break;

      case "FAILED":
        console.log("Payment failed:", response);
        return NextResponse.redirect(`${hostPort}/payment?error=payment_failed&reason=${response.responseCode || 'unknown'}`, {
          status: 301,
        });

      case "CANCELLED":
        console.log("Payment cancelled by user");
        return NextResponse.redirect(`${hostPort}/payment?error=payment_cancelled`, {
          status: 301,
        });

      case "DECLINED":
        console.log("Payment declined:", response);
        return NextResponse.redirect(`${hostPort}/payment?error=payment_declined&reason=${response.responseCode || 'unknown'}`, {
          status: 301,
        });

      case "PENDING":
        console.log("Payment is still pending");
        return NextResponse.redirect(`${hostPort}/payment?error=payment_pending`, {
          status: 301,
        });

      default:
        console.log("Unknown payment state:", response.state);
        return NextResponse.redirect(`${hostPort}/payment?error=unknown_status&state=${response.state}`, {
          status: 301,
        });
    }
  } catch (error) {
    console.error("Payment status check error:", error);
    return NextResponse.redirect(`${getHostPort()}/payment?error=status_check_failed`, {
      status: 301,
    });
  }
}
