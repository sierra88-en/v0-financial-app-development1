import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { TransactionList } from "@/components/transacciones/transaction-list"

export default async function GastosPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const { data: gastos } = await supabase
    .from("transacciones")
    .select(
      `
      id,
      descripcion,
      monto,
      tipo,
      fecha,
      metodo_pago,
      categorias (nombre, color)
    `,
    )
    .eq("user_id", user.id)
    .eq("tipo", "gasto")
    .order("fecha", { ascending: false })

  const gastosFormateados =
    gastos?.map((g) => ({
      id: g.id,
      descripcion: g.descripcion || "Sin descripción",
      monto: Number(g.monto),
      tipo: "gasto" as const,
      fecha: g.fecha,
      metodo_pago: g.metodo_pago,
      categoria: g.categorias as any,
    })) || []

  const totalGastos = gastosFormateados.reduce((sum, g) => sum + g.monto, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gastos</h1>
          <p className="text-muted-foreground">Gestiona todos tus gastos</p>
        </div>
        <Button asChild className="bg-red-600 hover:bg-red-700">
          <Link href="/dashboard/gastos/nuevo">
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Gasto
          </Link>
        </Button>
      </div>

      <div className="rounded-lg bg-gradient-to-r from-red-500 to-red-600 p-6 text-white shadow-lg">
        <p className="text-sm font-medium text-red-100">Total de Gastos</p>
        <p className="text-3xl font-bold mt-1">${totalGastos.toLocaleString("es-MX", { minimumFractionDigits: 2 })}</p>
        <p className="text-sm text-red-100 mt-1">{gastosFormateados.length} transacciones</p>
      </div>

      <TransactionList transactions={gastosFormateados} />
    </div>
  )
}
