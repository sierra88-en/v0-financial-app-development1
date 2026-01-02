import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { TransactionList } from "@/components/transacciones/transaction-list"

export default async function IngresosPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const { data: ingresos } = await supabase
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
    .eq("tipo", "ingreso")
    .order("fecha", { ascending: false })

  const ingresosFormateados =
    ingresos?.map((i) => ({
      id: i.id,
      descripcion: i.descripcion || "Sin descripción",
      monto: Number(i.monto),
      tipo: "ingreso" as const,
      fecha: i.fecha,
      metodo_pago: i.metodo_pago,
      categoria: i.categorias as any,
    })) || []

  const totalIngresos = ingresosFormateados.reduce((sum, i) => sum + i.monto, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Ingresos</h1>
          <p className="text-muted-foreground">Gestiona todos tus ingresos</p>
        </div>
        <Button asChild className="bg-emerald-600 hover:bg-emerald-700">
          <Link href="/dashboard/ingresos/nuevo">
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Ingreso
          </Link>
        </Button>
      </div>

      <div className="rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 p-6 text-white shadow-lg">
        <p className="text-sm font-medium text-emerald-100">Total de Ingresos</p>
        <p className="text-3xl font-bold mt-1">
          ${totalIngresos.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
        </p>
        <p className="text-sm text-emerald-100 mt-1">{ingresosFormateados.length} transacciones</p>
      </div>

      <TransactionList transactions={ingresosFormateados} />
    </div>
  )
}
