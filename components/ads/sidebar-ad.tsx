"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Megaphone } from "lucide-react"

export function SidebarAd() {
  return (
    <Card className="border-dashed border-2 border-muted-foreground/20 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Megaphone className="h-5 w-5 text-blue-600" />
          <p className="text-sm font-semibold text-foreground">Anuncio Patrocinado</p>
        </div>
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">
            Este espacio está disponible para anunciantes que deseen llegar a emprendedores y pequeñas empresas.
          </p>
          <div className="pt-2 border-t border-border">
            <p className="text-xs font-medium text-muted-foreground">Espacio publicitario 300x250</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
