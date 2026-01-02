"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { createCheckoutSession } from "@/app/actions/checkout"
import { Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface CheckoutButtonProps {
  planId: string
  planName: string
  disabled?: boolean
}

export function CheckoutButton({ planId, planName, disabled }: CheckoutButtonProps) {
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleCheckout = async () => {
    setLoading(true)
    try {
      const result = await createCheckoutSession(planId)

      if (result.error) {
        toast({
          title: "Error",
          description: result.error,
          variant: "destructive",
        })
        return
      }

      if (result.url) {
        window.location.href = result.url
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Error al procesar el pago",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button onClick={handleCheckout} disabled={disabled || loading} className="w-full">
      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {loading ? "Procesando..." : `Seleccionar ${planName}`}
    </Button>
  )
}
