import { createClient } from "@/lib/supabase/server"
import { StatCard } from "@/components/dashboard/stat-card"
import { RecentTransactions } from "@/components/dashboard/recent-transactions"
import { TrendingUp, TrendingDown, Wallet, FileText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ConditionalAd } from "@/components/ads/conditional-ad"
import { UpgradeCard } from "@/components/premium/upgrade-card"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: transacciones } = await supabase
    .from("transacciones")
    .select(
      `
      id,
      descripcion,
      monto,
      tipo,
      fecha,
      categorias (nombre)
    `,
    )
    .eq("user_id", user.id)
    .order("fecha", { ascending: false })
    .limit(5)

  const inicioMes = new Date()
  inicioMes.setDate(1)
  inicioMes.setHours(0, 0, 0, 0)

  const { data: ingresosData } = await supabase
    .from("transacciones")
    .select("monto")
    .eq("user_id", user.id)
    .eq("tipo", "ingreso")
    .gte("fecha", inicioMes.toISOString())

  const { data: gastosData } = await supabase
    .from("transacciones")
    .select("monto")
    .eq("user_id", user.id)
    .eq("tipo", "gasto")
    .gte("fecha", inicioMes.toISOString())

  const { data: facturasData } = await supabase
    .from("facturas")
    .select("total, estado")
    .eq("user_id", user.id)
    .eq("estado", "pendiente")

  const totalIngresos = ingresosData?.reduce((sum, t) => sum + Number(t.monto), 0) || 0
  const totalGastos = gastosData?.reduce((sum, t) => sum + Number(t.monto), 0) || 0
  const balance = totalIngresos - totalGastos
  const facturasPendientes = facturasData?.reduce((sum, f) => sum + Number(f.total), 0) || 0

  const transaccionesFormateadas =
    transacciones?.map((t) => ({
      id: t.id,
      descripcion: t.descripcion || "Sin descripción",
      monto: Number(t.monto),
      tipo: t.tipo as "ingreso" | "gasto",
      fecha: new Date(t.fecha).toLocaleDateString("es-MX", { day: "numeric", month: "short" }),
      categoria: (t.categorias as any)?.nombre || "Sin categoría",
    })) || []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Resumen de tus finanzas</p>
      </div>

      <ConditionalAd size="medium" position="dashboard-top" />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Balance Total"
          value={`$${balance.toLocaleString("es-MX", { minimumFractionDigits: 2 })}`}
          change={balance >= 0 ? "Positivo" : "Negativo"}
          changeType={balance >= 0 ? "positive" : "negative"}
          icon={Wallet}
          iconColor={balance >= 0 ? "bg-emerald-600" : "bg-red-600"}
        />
        <StatCard
          title="Ingresos del Mes"
          value={`$${totalIngresos.toLocaleString("es-MX", { minimumFractionDigits: 2 })}`}
          change="Este mes"
          changeType="positive"
          icon={TrendingUp}
          iconColor="bg-emerald-600"
        />
        <StatCard
          title="Gastos del Mes"
          value={`$${totalGastos.toLocaleString("es-MX", { minimumFractionDigits: 2 })}`}
          change="Este mes"
          changeType="negative"
          icon={TrendingDown}
          iconColor="bg-red-600"
        />
        <StatCard
          title="Facturas Pendientes"
          value={`$${facturasPendientes.toLocaleString("es-MX", { minimumFractionDigits: 2 })}`}
          change="Por cobrar"
          changeType="neutral"
          icon={FileText}
          iconColor="bg-blue-600"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <RecentTransactions transactions={transaccionesFormateadas} />

          <Card>
            <CardHeader>
              <CardTitle>Acciones Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <a
                href="/dashboard/ingresos"
                className="flex items-center justify-between rounded-lg border border-border p-4 transition-colors hover:bg-accent"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-emerald-100 p-2">
                    <TrendingUp className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-medium">Registrar Ingreso</p>
                    <p className="text-xs text-muted-foreground">Añade un nuevo ingreso</p>
                  </div>
                </div>
              </a>
              <a
                href="/dashboard/gastos"
                className="flex items-center justify-between rounded-lg border border-border p-4 transition-colors hover:bg-accent"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-red-100 p-2">
                    <TrendingDown className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <p className="font-medium">Registrar Gasto</p>
                    <p className="text-xs text-muted-foreground">Añade un nuevo gasto</p>
                  </div>
                </div>
              </a>
              <a
                href="/dashboard/facturas"
                className="flex items-center justify-between rounded-lg border border-border p-4 transition-colors hover:bg-accent"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-blue-100 p-2">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">Nueva Factura</p>
                    <p className="text-xs text-muted-foreground">Crea una factura</p>
                  </div>
                </div>
              </a>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <UpgradeCard />
          <ConditionalAd type="sidebar" position="dashboard-sidebar" />
        </div>
      </div>
    </div>
  )
}
