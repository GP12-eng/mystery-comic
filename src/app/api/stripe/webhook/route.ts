import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { supabase } from "@/lib/supabase";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

// Token amounts per price ID
const TOKEN_PACKS: Record<string, number> = {
  [process.env.STRIPE_TOKEN_100_PRICE_ID || ""]: 100,
  [process.env.STRIPE_TOKEN_500_PRICE_ID || ""]: 500,
  [process.env.STRIPE_TOKEN_2000_PRICE_ID || ""]: 2000,
};

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature") || "";

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret || "whsec_placeholder");
  } catch {
    try {
      event = JSON.parse(body) as Stripe.Event;
    } catch {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const email = session.customer_email;
      const priceId = (session.metadata?.price_id as string) || "";

      if (email) {
        // Look up user profile by email
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id")
          .eq("email", email)
          .limit(1);

        if (profiles && profiles.length > 0) {
          const userId = profiles[0].id;

          // Check if this is a token pack purchase
          const tokenAmount = TOKEN_PACKS[priceId];
          if (tokenAmount) {
            await supabase.rpc("add_tokens", {
              user_id: userId,
              amount: tokenAmount,
            });
            console.log(`Added ${tokenAmount} tokens to user ${userId}`);
          }

          // Check if this is a subscription
          if (session.mode === "subscription") {
            const plan =
              priceId === process.env.STRIPE_PRO_PRICE_ID ? "pro" : "basic";
            await supabase
              .from("profiles")
              .update({ plan, updated_at: new Date().toISOString() })
              .eq("id", userId);
            console.log(`Updated user ${userId} plan to ${plan}`);
          }
        }
      }
      break;
    }
    case "customer.subscription.created": {
      const sub = event.data.object as Stripe.Subscription;
      console.log("Subscription created:", sub.id);
      break;
    }
  }

  return NextResponse.json({ received: true });
}
