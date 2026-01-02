import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { IncomeExpenseChart } from "@/components/reportes/income-expense-chart"
import { CategoryChart } from "@/components/reportes/category-chart"
import { BalanceTrendChart } from "@/components/reportes/balance-trend-chart"
import { TrendingUp, TrendingDown, DollarSign, Calendar } from "lucide-react"
import { ConditionalAd } from "@/components/ads/conditional-ad"

export default async function ReportesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  // Obtener datos de los últimos 6 meses
  const sixMonthsAgo = new Date()
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

  const { data: transacciones } = await supabase
    .from("transacciones")
    .select(
      `
      monto,
      tipo,
      fecha,
      categoria_id,
      categorias (nombre, color)
    `,
    )
    .eq("user_id", user.id)
    .gte("fecha", sixMonthsAgo.toISOString().split("T")[0])
    .order("fecha")

  // Procesar datos para gráficas
  const mesesMap = new Map<string, { ingresos: number; gastos: number }>()
  const categoriasIngresosMap = new Map<string, { total: number; color: string }>()
  const categoriasGastosMap = new Map<string, { total: number; color: string }>()

  transacciones?.forEach((t) => {
    const fecha = new Date(t.fecha)
    const mesKey = fecha.toLocaleDateString("es-MX", { month: "short", year: "numeric" })

    // Datos mensuales
    if (!mesesMap.has(mesKey)) {
      mesesMap.set(mesKey, { ingresos: 0, gastos: 0 })
    }
    const mesData = mesesMap.get(mesKey)!
    if (t.tipo === "ingreso") {
      mesData.ingresos += Number(t.monto)
    } else {
      mesData.gastos += Number(t.monto)
    }

    // Datos por categoría
    const categoria = t.categorias as any
    if (categoria) {
      const map = t.tipo === "ingreso" ? categoriasIngresosMap : categoriasGastosMap
      if (!map.has(categoria.nombre)) {
        map.set(categoria.nombre, { total: 0, color: categoria.color })
      }
      const catData = map.get(categoria.nombre)!
      catData.total += Number(t.monto)
    }
  })

  // Convertir a arrays para las gráficas
  const chartData = Array.from(mesesMap.entries()).map(([mes, data]) => ({
    mes,
    ingresos: data.ingresos,
    gastos: data.gastos,
  }))

  const categoriasIngresos = Array.from(categoriasIngresosMap.entries()).map(([nombre, data]) => ({
    nombre,
    total: data.total,
    color: data.color,
  }))

  const categoriasGastos = Array.from(categoriasGastosMap.entries()).map(([nombre, data]) => ({
    nombre,
    total: data.total,
    color: data.color,
  }))

  // Calcular balance acumulado
  let balanceAcumulado = 0
  const balanceTrend = chartData.map((item) => {
    balanceAcumulado += item.ingresos - item.gastos
    return {
      mes: item.mes,
      balance: balanceAcumulado,
    }
  })

  // Calcular totales del período
  const totalIngresos =
    transacciones?.filter((t) => t.tipo === "ingreso").reduce((sum, t) => sum + Number(t.monto), 0) || 0
  const totalGastos = transacciones?.filter((t) => t.tipo === "gasto").reduce((sum, t) => sum + Number(t.monto), 0) || 0
  const balance = totalIngresos - totalGastos

  // Calcular promedios mensuales
  const mesesConDatos = mesesMap.size || 1
  const promedioIngresos = totalIngresos / mesesConDatos
  const promedioGastos = totalGastos / mesesConDatos

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Reportes Financieros</h1>
        <p className="text-muted-foreground">Análisis detallado de tus finanzas</p>
      </div>

      {/* Resumen del período */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Balance Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${balance >= 0 ? "text-emerald-600" : "text-red-600"}`}>
              ${balance.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground">Últimos 6 meses</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Ingresos</CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">
              ${totalIngresos.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground">
              Promedio: ${promedioIngresos.toLocaleString("es-MX", { minimumFractionDigits: 2 })}/mes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Gastos</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              ${totalGastos.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground">
              Promedio: ${promedioGastos.toLocaleString("es-MX", { minimumFractionDigits: 2 })}/mes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Período</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mesesConDatos}</div>
            <p className="text-xs text-muted-foreground">Meses analizados</p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficas principales */}
      <div className="grid gap-6 lg:grid-cols-1">
        <IncomeExpenseChart data={chartData} />
      </div>

      <div className="grid gap-6 lg:grid-cols-1">
        <BalanceTrendChart data={balanceTrend} />
      </div>

      <ConditionalAd size="large" position="reportes-middle" />

      <div className="grid gap-6 lg:grid-cols-2">
        <CategoryChart data={categoriasIngresos} title="Ingresos por Categoría" />
        <CategoryChart data={categoriasGastos} title="Gastos por Categoría" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top Categorías de Ingresos</CardTitle>
          </CardHeader>
          <CardContent>
            {categoriasIngresos.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">No hay datos</p>
            ) : (
              <div className="space-y-3">
                {categoriasIngresos
                  .sort((a, b) => b.total - a.total)
                  .slice(0, 5)
                  .map((cat, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: cat.color }} />
                        <span className="font-medium">{cat.nombre}</span>
                      </div>
                      <span className="font-semibold text-emerald-600">
                        ${cat.total.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Categorías de Gastos</CardTitle>
          </CardHeader>
          <CardContent>
            {categoriasGastos.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">No hay datos</p>
            ) : (
              <div className="space-y-3">
                {categoriasGastos
                  .sort((a, b) => b.total - a.total)
                  .slice(0, 5)
                  .map((cat, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: cat.color }} />
                        <span className="font-medium">{cat.nombre}</span>
                      </div>
                      <span className="font-semibold text-red-600">
                        ${cat.total.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <ConditionalAd size="large" position="reportes-bottom" />
    </div>
  )
}
