import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Check, Sparkles } from "lucide-react"
import Link from "next/link"

export function UpgradeCard() {
  return (
    <Card className="border-2 border-amber-500/50 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-amber-600" />
          <CardTitle className="text-amber-900 dark:text-amber-100">Actualiza a Premium</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">Desbloquea funciones avanzadas para tu negocio</p>
        <ul className="space-y-2">
          {[
            "Sin publicidad",
            "Reportes ilimitados",
            "Exportación avanzada",
            "Soporte prioritario",
            "Múltiples empresas",
          ].map((feature, i) => (
            <li key={i} className="flex items-center gap-2 text-sm">
              <Check className="h-4 w-4 text-emerald-600" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
        <Button
          asChild
          className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
        >
          <Link href="/dashboard/premium">Actualizar Ahora</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
