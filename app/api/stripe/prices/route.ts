import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { rateLimit } from "@/lib/rateLimit";

// Intentionally public -- the landing page needs to show real pricing to
// signed-out visitors before they sign up. Price amounts aren't sensitive;
// rate-limit by IP instead of user id since there's no auth here.
export async function GET(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`prices:${ip}`, 30, 5 * 60 * 1000)) {
    return new NextResponse("Too many requests", { status: 429 });
  }

  const [monthly, yearly] = await Promise.all([
    stripe.prices.retrieve(process.env.STRIPE_PRICE_ID_MONTHLY!),
    stripe.prices.retrieve(process.env.STRIPE_PRICE_ID_YEARLY!),
  ]);

  return NextResponse.json({
    monthly: {
      amount: monthly.unit_amount,
      currency: monthly.currency,
    },
    yearly: {
      amount: yearly.unit_amount,
      currency: yearly.currency,
    },
  });
}
