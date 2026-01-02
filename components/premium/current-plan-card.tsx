"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Check, Crown, Sparkles } from "lucide-react"
import { useRouter } from "next/navigation"

interface CurrentPlanCardProps {
  planType: "basico" | "pro" | "empresarial"
  isActive: boolean
  expiresAt?: string | null
}

const planDetails = {
  basico: {
    name: "Plan Básico",
    icon: Check,
    color: "text-gray-600",
    bgColor: "bg-gray-100",
    features: ["Gestión de ingresos y gastos", "Hasta 50 transacciones/mes", "Reportes básicos", "Con publicidad"],
  },
  pro: {
    name: "Plan Pro",
    icon: Sparkles,
    color: "text-emerald-600",
    bgColor: "bg-emerald-100",
    features: [
      "Todo del plan Básico",
      "Transacciones ilimitadas",
      "Sin publicidad",
      "Reportes avanzados",
      "Soporte prioritario",
    ],
  },
  empresarial: {
    name: "Plan Empresarial",
    icon: Crown,
    color: "text-purple-600",
    bgColor: "bg-purple-100",
    features: [
      "Todo del plan Pro",
      "Múltiples usuarios",
      "API de integración",
      "Soporte 24/7",
      "Asesoría personalizada",
    ],
  },
}

export function CurrentPlanCard({ planType, isActive, expiresAt }: CurrentPlanCardProps) {
  const router = useRouter()
  const plan = planDetails[planType]
  const Icon = plan.icon

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${plan.bgColor}`}>
              <Icon className={`h-5 w-5 ${plan.color}`} />
            </div>
            <div>
              <CardTitle>{plan.name}</CardTitle>
              <CardDescription>Tu plan actual</CardDescription>
            </div>
          </div>
          <Badge variant={isActive ? "default" : "secondary"} className={isActive ? "bg-emerald-600" : ""}>
            {isActive ? "Activo" : "Inactivo"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          {plan.features.map((feature, index) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <Check className="h-4 w-4 text-emerald-600 flex-shrink-0" />
              <span>{feature}</span>
            </div>
          ))}
        </div>

        {expiresAt && (
          <div className="text-sm text-muted-foreground">
            Expira el:{" "}
            {new Date(expiresAt).toLocaleDateString("es-MX", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </div>
        )}

        {planType === "basico" && (
          <Button
            className="w-full bg-emerald-600 hover:bg-emerald-700"
            onClick={() => router.push("/dashboard/premium")}
          >
            Mejorar Plan
          </Button>
        )}

        {planType !== "basico" && (
          <Button variant="outline" className="w-full bg-transparent" onClick={() => router.push("/dashboard/premium")}>
            Ver Todos los Planes
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
