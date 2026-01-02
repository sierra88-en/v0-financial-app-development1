import Stripe from "stripe"

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2025-01-27.acacia",
      typescript: true,
    })
  : null

export function getStripe() {
  if (!stripe) {
    throw new Error("Stripe no está configurado. Agrega STRIPE_SECRET_KEY a las variables de entorno.")
  }
  return stripe
}
