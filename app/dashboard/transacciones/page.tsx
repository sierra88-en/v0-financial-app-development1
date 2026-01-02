import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import { TrendingUp, TrendingDown } from "lucide-react"
import Link from "next/link"
import { TransactionList } from "@/components/transacciones/transaction-list"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default async function TransaccionesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const { data: transacciones } = await supabase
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
    .order("fecha", { ascending: false })

  const transaccionesFormateadas =
    transacciones?.map((t) => ({
      id: t.id,
      descripcion: t.descripcion || "Sin descripción",
      monto: Number(t.monto),
      tipo: t.tipo as "ingreso" | "gasto",
      fecha: t.fecha,
      metodo_pago: t.metodo_pago,
      categoria: t.categorias as any,
    })) || []

  const ingresos = transaccionesFormateadas.filter((t) => t.tipo === "ingreso")
  const gastos = transaccionesFormateadas.filter((t) => t.tipo === "gasto")

  const totalIngresos = ingresos.reduce((sum, i) => sum + i.monto, 0)
  const totalGastos = gastos.reduce((sum, g) => sum + g.monto, 0)
  const balance = totalIngresos - totalGastos

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Transacciones</h1>
          <p className="text-muted-foreground">Historial completo de ingresos y gastos</p>
        </div>
        <div className="flex gap-2">
          <Button
            asChild
            variant="outline"
            className="border-emerald-600 text-emerald-600 hover:bg-emerald-50 bg-transparent"
          >
            <Link href="/dashboard/ingresos/nuevo">
              <TrendingUp className="mr-2 h-4 w-4" />
              Ingreso
            </Link>
          </Button>
          <Button asChild variant="outline" className="border-red-600 text-red-600 hover:bg-red-50 bg-transparent">
            <Link href="/dashboard/gastos/nuevo">
              <TrendingDown className="mr-2 h-4 w-4" />
              Gasto
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-6">
          <p className="text-sm font-medium text-muted-foreground">Balance Total</p>
          <p className={`text-2xl font-bold mt-1 ${balance >= 0 ? "text-emerald-600" : "text-red-600"}`}>
            ${balance.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-6">
          <p className="text-sm font-medium text-emerald-700">Total Ingresos</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            ${totalIngresos.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="rounded-lg border border-red-200 bg-red-50 p-6">
          <p className="text-sm font-medium text-red-700">Total Gastos</p>
          <p className="text-2xl font-bold text-red-600 mt-1">
            ${totalGastos.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      <Tabs defaultValue="todas" className="space-y-4">
        <TabsList>
          <TabsTrigger value="todas">Todas ({transaccionesFormateadas.length})</TabsTrigger>
          <TabsTrigger value="ingresos">Ingresos ({ingresos.length})</TabsTrigger>
          <TabsTrigger value="gastos">Gastos ({gastos.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="todas" className="space-y-4">
          <TransactionList transactions={transaccionesFormateadas} />
        </TabsContent>
        <TabsContent value="ingresos" className="space-y-4">
          <TransactionList transactions={ingresos} />
        </TabsContent>
        <TabsContent value="gastos" className="space-y-4">
          <TransactionList transactions={gastos} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
