"use server"

import { getStripe } from "@/lib/stripe"
import { PLANS } from "@/lib/products"
import { createClient } from "@/lib/supabase/server"
import { headers } from "next/headers"

export async function createCheckoutSession(planId: string) {
  try {
    const stripe = getStripe()

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { error: "No autenticado" }
    }

    const plan = Object.values(PLANS).find((p) => p.id === planId)
    if (!plan || !plan.priceId) {
      return { error: "Plan inválido" }
    }

    const headersList = await headers()
    const origin = headersList.get("origin") || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"

    const session = await stripe.checkout.sessions.create({
      customer_email: user.email,
      client_reference_id: user.id,
      line_items: [
        {
          price: plan.priceId,
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: `${origin}/dashboard/premium?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/dashboard/premium?canceled=true`,
      metadata: {
        user_id: user.id,
        plan_id: planId,
      },
    })

    return { url: session.url }
  } catch (error: any) {
    console.error("[v0] Error creating checkout session:", error)
    return { error: error.message || "Error al crear sesión de pago" }
  }
}

export async function createPortalSession() {
  try {
    const stripe = getStripe()

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { error: "No autenticado" }
    }

    const { data: subscription } = await supabase
      .from("subscription_plans")
      .select("stripe_customer_id")
      .eq("user_id", user.id)
      .single()

    if (!subscription?.stripe_customer_id) {
      return { error: "No se encontró suscripción activa" }
    }

    const headersList = await headers()
    const origin = headersList.get("origin") || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"

    const session = await stripe.billingPortal.sessions.create({
      customer: subscription.stripe_customer_id,
      return_url: `${origin}/dashboard/premium`,
    })

    return { url: session.url }
  } catch (error: any) {
    console.error("[v0] Error creating portal session:", error)
    return { error: error.message || "Error al crear sesión del portal" }
  }
}
