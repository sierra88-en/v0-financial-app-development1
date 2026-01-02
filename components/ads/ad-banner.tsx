"use client"

import { Card, CardContent } from "@/components/ui/card"
import { ExternalLink } from "lucide-react"

interface AdBannerProps {
  size?: "small" | "medium" | "large"
  position?: string
}

export function AdBanner({ size = "medium", position = "general" }: AdBannerProps) {
  const heights = {
    small: "h-24",
    medium: "h-32",
    large: "h-48",
  }

  return (
    <Card className="border-dashed border-2 border-muted-foreground/20 bg-muted/30">
      <CardContent className={`flex items-center justify-center ${heights[size]} p-4`}>
        <div className="text-center space-y-2">
          <ExternalLink className="h-6 w-6 text-muted-foreground mx-auto" />
          <div>
            <p className="text-sm font-medium text-muted-foreground">Espacio Publicitario</p>
            <p className="text-xs text-muted-foreground/70">
              {size === "large" ? "Banner Premium" : size === "medium" ? "Banner Estándar" : "Banner Compacto"}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
