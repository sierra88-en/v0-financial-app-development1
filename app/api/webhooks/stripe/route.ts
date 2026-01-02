import { createClient } from "@supabase/supabase-js"
import { headers } from "next/headers"
import { NextResponse } from "next/server"
import type Stripe from "stripe"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function POST(req: Request) {
  const { stripe } = await import("@/lib/stripe")

  if (!stripe) {
    console.error("[v0] Stripe not configured")
    return NextResponse.json({ error: "Stripe not configured" }, { status: 503 })
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error("[v0] Supabase not configured")
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 })
  }

  const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  const body = await req.text()
  const headersList = await headers()
  const signature = headersList.get("stripe-signature")

  if (!signature) {
    return NextResponse.json({ error: "No signature" }, { status: 400 })
  }

  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 503 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err: any) {
    console.error("[v0] Webhook signature verification failed:", err.message)
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
  }

  console.log("[v0] Stripe webhook event:", event.type)

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session

        if (session.mode === "subscription") {
          const userId = session.metadata?.user_id
          const planId = session.metadata?.plan_id

          if (!userId || !planId) {
            console.error("[v0] Missing metadata in session")
            break
          }

          const subscription = await stripe.subscriptions.retrieve(session.subscription as string)

          const { error } = await supabaseAdmin.from("subscription_plans").upsert({
            user_id: userId,
            plan_type: planId,
            stripe_customer_id: session.customer as string,
            stripe_subscription_id: subscription.id,
            status: "active",
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            cancel_at_period_end: subscription.cancel_at_period_end,
          })

          if (error) {
            console.error("[v0] Error updating subscription:", error)
          } else {
            console.log("[v0] Subscription created/updated for user:", userId)
          }
        }
        break
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription

        const { error } = await supabaseAdmin
          .from("subscription_plans")
          .update({
            status: subscription.status,
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            cancel_at_period_end: subscription.cancel_at_period_end,
          })
          .eq("stripe_subscription_id", subscription.id)

        if (error) {
          console.error("[v0] Error updating subscription status:", error)
        }
        break
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription

        const { error } = await supabaseAdmin
          .from("subscription_plans")
          .update({
            status: "canceled",
            plan_type: "basico",
          })
          .eq("stripe_subscription_id", subscription.id)

        if (error) {
          console.error("[v0] Error canceling subscription:", error)
        }
        break
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice

        if (invoice.subscription) {
          const { error } = await supabaseAdmin
            .from("subscription_plans")
            .update({
              status: "past_due",
            })
            .eq("stripe_subscription_id", invoice.subscription as string)

          if (error) {
            console.error("[v0] Error updating payment failed status:", error)
          }
        }
        break
      }
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error("[v0] Error processing webhook:", error)
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 })
  }
}
