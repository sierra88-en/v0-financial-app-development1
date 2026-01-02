import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TransactionForm } from "@/components/transacciones/transaction-form"

export default async function NuevoIngresoPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const { data: categorias } = await supabase
    .from("categorias")
    .select("id, nombre, color")
    .eq("user_id", user.id)
    .eq("tipo", "ingreso")
    .order("nombre")

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">Nuevo Ingreso</h1>
        <p className="text-muted-foreground">Registra un nuevo ingreso</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Información del Ingreso</CardTitle>
        </CardHeader>
        <CardContent>
          <TransactionForm tipo="ingreso" categorias={categorias || []} />
        </CardContent>
      </Card>
    </div>
  )
}
