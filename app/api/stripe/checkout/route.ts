import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { APP_URL } from "@/lib/appUrl";
import { rateLimit } from "@/lib/rateLimit";

const PRICE_IDS: Record<string, string> = {
  month: process.env.STRIPE_PRICE_ID_MONTHLY!,
  year: process.env.STRIPE_PRICE_ID_YEARLY!,
};

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  if (!rateLimit(`checkout:${userId}`, 10, 5 * 60 * 1000)) {
    return new NextResponse("Too many requests", { status: 429 });
  }

  const body = await req.json().catch(() => ({}));
  const interval = body?.interval === "year" ? "year" : "month";
  const priceId = PRICE_IDS[interval];

  const { data: existing } = await supabaseAdmin
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", userId)
    .maybeSingle();

  let customerId = existing?.stripe_customer_id as string | undefined;
  if (!customerId) {
    const user = await currentUser();
    // Idempotency key scoped to this user: if they double-click Subscribe
    // or have two tabs open, concurrent requests that both miss the
    // `existing` lookup above (it's only populated later by the webhook)
    // resolve to the same Stripe customer instead of creating duplicates.
    const customer = await stripe.customers.create(
      {
        email: user?.primaryEmailAddress?.emailAddress,
        metadata: { clerkUserId: userId },
      },
      { idempotencyKey: `customer-create-${userId}` }
    );
    customerId = customer.id;
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    client_reference_id: userId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${APP_URL}/?checkout=success`,
    cancel_url: `${APP_URL}/?checkout=cancelled`,
  });

  return NextResponse.json({ url: session.url });
}
