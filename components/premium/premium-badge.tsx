import { Crown } from "lucide-react"

export function PremiumBadge() {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1 text-xs font-semibold text-white shadow-lg">
      <Crown className="h-3 w-3" />
      Premium
    </div>
  )
}
