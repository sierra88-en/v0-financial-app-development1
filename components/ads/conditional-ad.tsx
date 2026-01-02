import { createClient } from "@/lib/supabase/server"
import { AdBanner } from "./ad-banner"
import { SidebarAd } from "./sidebar-ad"

interface ConditionalAdProps {
  type?: "banner" | "sidebar"
  size?: "small" | "medium" | "large"
  position?: string
}

export async function ConditionalAd({ type = "banner", size = "medium", position = "general" }: ConditionalAdProps) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  // Verificar el plan del usuario
  const { data: subscription } = await supabase
    .from("subscription_plans")
    .select("plan_type")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .single()

  // Solo mostrar anuncios si el usuario tiene plan básico o no tiene plan
  const shouldShowAds = !subscription || subscription.plan_type === "basico"

  if (!shouldShowAds) return null

  if (type === "sidebar") {
    return <SidebarAd />
  }

  return <AdBanner size={size} position={position} />
}
