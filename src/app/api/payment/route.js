import { getTokenFromHeader } from "@/lib/getToken";
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import {
  StandardCheckoutClient,
  Env,
  StandardCheckoutPayRequest,
} from "pg-sdk-node";

const dev = process.env.NODE_ENV !== "production";
const port = process.env.PORT || 3000;

// More reliable URL construction
const getHostPort = () => {
  if (dev) {
    return `http://localhost:${port}`;
  }
  // For production, try to get from environment or use a fallback
  const serverUrl = process.env.NEXT_PUBLIC_DEV_SERVER || process.env.VERCEL_URL || process.env.NEXT_PUBLIC_SERVER;
  if (serverUrl) {
    return `https://${serverUrl}`;
  }
  // Fallback for development
  return `http://localhost:${port}`;
};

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

export async function POST(req) {
  const token = getTokenFromHeader(req);
  try {
    const merchantOrderId = randomUUID();
    const amount = 999 * 100;
    const hostPort = getHostPort();
    const redirectUrl = `${hostPort}/api/payment/status?id=${merchantOrderId}&userId=${token.id}`;

    console.log(redirectUrl,"redirectUrl");
    

    const request = StandardCheckoutPayRequest.builder()
      .merchantOrderId(merchantOrderId)
      .amount(amount)
      .redirectUrl(redirectUrl)
      .build();

    const response = await client.pay(request);    

    return NextResponse.json({
      redirectUrl: response.redirectUrl,
    });
  } catch (error) {
    console.error(error);

    // Handle errors
    return NextResponse.json(
      { error: "Payment initiation failed", details: error.message },
      { status: 500 }
    );
  }
}
