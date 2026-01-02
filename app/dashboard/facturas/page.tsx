import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Plus, FileText } from "lucide-react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default async function FacturasPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const { data: facturas } = await supabase
    .from("facturas")
    .select(
      `
      *,
      clientes (nombre)
    `,
    )
    .eq("user_id", user.id)
    .order("fecha_emision", { ascending: false })

  const todasFacturas = facturas || []
  const pendientes = todasFacturas.filter((f) => f.estado === "pendiente")
  const pagadas = todasFacturas.filter((f) => f.estado === "pagada")
  const vencidas = todasFacturas.filter((f) => f.estado === "vencida")

  const totalPendiente = pendientes.reduce((sum, f) => sum + Number(f.total), 0)
  const totalPagado = pagadas.reduce((sum, f) => sum + Number(f.total), 0)

  const FacturaCard = ({ factura }: { factura: any }) => (
    <Link href={`/dashboard/facturas/${factura.id}`}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <FileText className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-lg">{factura.numero_factura}</h3>
              </div>
              <p className="text-sm text-muted-foreground">{(factura.clientes as any)?.nombre || "Sin cliente"}</p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                factura.estado === "pagada"
                  ? "bg-emerald-100 text-emerald-700"
                  : factura.estado === "pendiente"
                    ? "bg-orange-100 text-orange-700"
                    : factura.estado === "vencida"
                      ? "bg-red-100 text-red-700"
                      : "bg-gray-100 text-gray-700"
              }`}
            >
              {factura.estado.charAt(0).toUpperCase() + factura.estado.slice(1)}
            </span>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Fecha de emisión</span>
              <span className="font-medium">
                {new Date(factura.fecha_emision).toLocaleDateString("es-MX", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
            {factura.fecha_vencimiento && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Vencimiento</span>
                <span className="font-medium">
                  {new Date(factura.fecha_vencimiento).toLocaleDateString("es-MX", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            )}
            <div className="flex justify-between items-center pt-3 border-t border-border">
              <span className="text-sm font-medium text-muted-foreground">Total</span>
              <span className="text-xl font-bold text-emerald-600">
                ${Number(factura.total).toLocaleString("es-MX", { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Facturas</h1>
          <p className="text-muted-foreground">Gestiona tus facturas y cobros</p>
        </div>
        <Button asChild className="bg-blue-600 hover:bg-blue-700">
          <Link href="/dashboard/facturas/nueva">
            <Plus className="mr-2 h-4 w-4" />
            Nueva Factura
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-orange-200 bg-orange-50 p-6">
          <p className="text-sm font-medium text-orange-700">Por Cobrar</p>
          <p className="text-2xl font-bold text-orange-600 mt-1">
            ${totalPendiente.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-orange-600 mt-1">{pendientes.length} facturas</p>
        </div>
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-6">
          <p className="text-sm font-medium text-emerald-700">Cobrado</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            ${totalPagado.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-emerald-600 mt-1">{pagadas.length} facturas</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-6">
          <p className="text-sm font-medium text-muted-foreground">Total Facturas</p>
          <p className="text-2xl font-bold mt-1">{todasFacturas.length}</p>
          <p className="text-xs text-muted-foreground mt-1">{vencidas.length > 0 && `${vencidas.length} vencidas`}</p>
        </div>
      </div>

      <Tabs defaultValue="todas" className="space-y-4">
        <TabsList>
          <TabsTrigger value="todas">Todas ({todasFacturas.length})</TabsTrigger>
          <TabsTrigger value="pendientes">Pendientes ({pendientes.length})</TabsTrigger>
          <TabsTrigger value="pagadas">Pagadas ({pagadas.length})</TabsTrigger>
          {vencidas.length > 0 && <TabsTrigger value="vencidas">Vencidas ({vencidas.length})</TabsTrigger>}
        </TabsList>
        <TabsContent value="todas" className="space-y-4">
          {todasFacturas.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <p className="text-muted-foreground">No hay facturas registradas</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {todasFacturas.map((factura) => (
                <FacturaCard key={factura.id} factura={factura} />
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="pendientes" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {pendientes.map((factura) => (
              <FacturaCard key={factura.id} factura={factura} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="pagadas" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {pagadas.map((factura) => (
              <FacturaCard key={factura.id} factura={factura} />
            ))}
          </div>
        </TabsContent>
        {vencidas.length > 0 && (
          <TabsContent value="vencidas" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {vencidas.map((factura) => (
                <FacturaCard key={factura.id} factura={factura} />
              ))}
            </div>
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}
