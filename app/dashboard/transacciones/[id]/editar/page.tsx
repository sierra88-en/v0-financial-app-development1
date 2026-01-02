import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TransactionForm } from "@/components/transacciones/transaction-form"

export default async function EditarTransaccionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const { data: transaccion } = await supabase
    .from("transacciones")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (!transaccion) notFound()

  const { data: categorias } = await supabase
    .from("categorias")
    .select("id, nombre, color")
    .eq("user_id", user.id)
    .eq("tipo", transaccion.tipo)
    .order("nombre")

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">
          Editar {transaccion.tipo === "ingreso" ? "Ingreso" : "Gasto"}
        </h1>
        <p className="text-muted-foreground">Actualiza la información de la transacción</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Información de la Transacción</CardTitle>
        </CardHeader>
        <CardContent>
          <TransactionForm
            tipo={transaccion.tipo as "ingreso" | "gasto"}
            categorias={categorias || []}
            transaccion={{
              id: transaccion.id,
              monto: Number(transaccion.monto),
              descripcion: transaccion.descripcion || "",
              categoria_id: transaccion.categoria_id || "",
              fecha: transaccion.fecha,
              metodo_pago: transaccion.metodo_pago,
              notas: transaccion.notas,
            }}
          />
        </CardContent>
      </Card>
    </div>
  )
}
