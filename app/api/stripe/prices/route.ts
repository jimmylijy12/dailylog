import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { stripe } from "@/lib/stripe";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return new NextResponse("Unauthorized", { status: 401 });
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
