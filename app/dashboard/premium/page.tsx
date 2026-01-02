import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Check, Crown, Zap, Shield, TrendingUp } from "lucide-react"
import { CheckoutButton } from "@/components/premium/checkout-button"
import { PLANS } from "@/lib/products"

export default async function PremiumPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const { data: subscription } = await supabase.from("subscription_plans").select("*").eq("user_id", user.id).single()

  const currentPlan = subscription?.plan_type || "basico"

  const planes = [
    {
      ...PLANS.BASICO,
      destacado: false,
    },
    {
      ...PLANS.PREMIUM,
      destacado: true,
    },
    {
      ...PLANS.EMPRESARIAL,
      destacado: false,
    },
  ]

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-white shadow-lg">
          <Crown className="h-5 w-5" />
          <span className="font-semibold">Planes Premium</span>
        </div>
        <h1 className="text-4xl font-bold text-foreground">Elige el plan perfecto para tu negocio</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Desbloquea todo el potencial de EvaFinanzas con nuestros planes premium. Sin compromisos, cancela cuando
          quieras.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3 max-w-6xl mx-auto">
        {planes.map((plan, index) => (
          <Card
            key={index}
            className={`relative ${plan.destacado ? "border-2 border-amber-500 shadow-xl scale-105" : "border-border"}`}
          >
            {plan.destacado && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1 text-xs font-semibold text-white shadow-lg">
                  <Zap className="h-3 w-3" />
                  Más Popular
                </span>
              </div>
            )}
            <CardHeader>
              <CardTitle className="text-2xl">{plan.nombre}</CardTitle>
              <CardDescription>{plan.descripcion}</CardDescription>
              <div className="pt-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">${plan.precio}</span>
                  <span className="text-muted-foreground">MXN</span>
                </div>
                <p className="text-sm text-muted-foreground">{plan.periodo}</p>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                {plan.caracteristicas.map((caracteristica, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span className="text-sm">{caracteristica}</span>
                  </li>
                ))}
              </ul>
              {plan.precio === 0 ? (
                <Button className="w-full bg-muted text-muted-foreground hover:bg-muted/80" disabled>
                  {currentPlan === "basico" ? "Plan Actual" : "Plan Gratuito"}
                </Button>
              ) : (
                <CheckoutButton planId={plan.id} planName={plan.nombre} disabled={currentPlan === plan.id} />
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-3 max-w-6xl mx-auto pt-8">
        <Card>
          <CardContent className="pt-6 text-center space-y-2">
            <Shield className="h-10 w-10 text-emerald-600 mx-auto" />
            <h3 className="font-semibold">Pago Seguro</h3>
            <p className="text-sm text-muted-foreground">Procesamiento seguro con encriptación SSL</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center space-y-2">
            <TrendingUp className="h-10 w-10 text-blue-600 mx-auto" />
            <h3 className="font-semibold">Crece sin límites</h3>
            <p className="text-sm text-muted-foreground">Escala tu plan según tus necesidades</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center space-y-2">
            <Crown className="h-10 w-10 text-amber-600 mx-auto" />
            <h3 className="font-semibold">Soporte Premium</h3>
            <p className="text-sm text-muted-foreground">Asistencia prioritaria cuando la necesites</p>
          </CardContent>
        </Card>
      </div>

      <Card className="max-w-4xl mx-auto bg-gradient-to-r from-emerald-50 to-blue-50 dark:from-emerald-950/20 dark:to-blue-950/20 border-emerald-200">
        <CardContent className="p-8 text-center space-y-4">
          <h2 className="text-2xl font-bold">¿Necesitas un plan personalizado?</h2>
          <p className="text-muted-foreground">
            Contáctanos para crear un plan a la medida de tu empresa con características específicas y precios
            especiales.
          </p>
          <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700">
            Contactar Ventas
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
