import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Edit, Mail, Phone, MapPin, FileText } from "lucide-react"
import Link from "next/link"

export default async function ClienteDetallePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const { data: cliente } = await supabase.from("clientes").select("*").eq("id", id).eq("user_id", user.id).single()

  if (!cliente) notFound()

  const { data: facturas } = await supabase
    .from("facturas")
    .select("*")
    .eq("cliente_id", id)
    .order("fecha_emision", { ascending: false })

  const totalFacturado = facturas?.reduce((sum, f) => sum + Number(f.total), 0) || 0
  const facturasPendientes = facturas?.filter((f) => f.estado === "pendiente").length || 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">{cliente.nombre}</h1>
          <p className="text-muted-foreground">Información del cliente</p>
        </div>
        <Button asChild className="bg-emerald-600 hover:bg-emerald-700">
          <Link href={`/dashboard/clientes/${id}/editar`}>
            <Edit className="mr-2 h-4 w-4" />
            Editar
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Datos de Contacto</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {cliente.email && (
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{cliente.email}</p>
                </div>
              </div>
            )}
            {cliente.telefono && (
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Teléfono</p>
                  <p className="font-medium">{cliente.telefono}</p>
                </div>
              </div>
            )}
            {(cliente.direccion || cliente.ciudad) && (
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Dirección</p>
                  <p className="font-medium">
                    {cliente.direccion && (
                      <span>
                        {cliente.direccion}
                        <br />
                      </span>
                    )}
                    {cliente.ciudad && cliente.estado && (
                      <span>
                        {cliente.ciudad}, {cliente.estado}
                      </span>
                    )}
                    {cliente.codigo_postal && <span> {cliente.codigo_postal}</span>}
                  </p>
                </div>
              </div>
            )}
            {cliente.rfc && (
              <div className="pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground">RFC</p>
                <p className="font-mono font-medium">{cliente.rfc}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Resumen de Facturación</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Total Facturado</p>
              <p className="text-2xl font-bold text-emerald-600">
                ${totalFacturado.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
              <div>
                <p className="text-sm text-muted-foreground">Total Facturas</p>
                <p className="text-xl font-semibold">{facturas?.length || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pendientes</p>
                <p className="text-xl font-semibold text-orange-600">{facturasPendientes}</p>
              </div>
            </div>
            <Button asChild className="w-full mt-4 bg-blue-600 hover:bg-blue-700">
              <Link href={`/dashboard/facturas/nueva?cliente=${id}`}>
                <FileText className="mr-2 h-4 w-4" />
                Nueva Factura
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Historial de Facturas</CardTitle>
        </CardHeader>
        <CardContent>
          {!facturas || facturas.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No hay facturas para este cliente</p>
          ) : (
            <div className="space-y-3">
              {facturas.map((factura) => (
                <Link key={factura.id} href={`/dashboard/facturas/${factura.id}`}>
                  <div className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent transition-colors">
                    <div>
                      <p className="font-medium">{factura.numero_factura}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(factura.fecha_emision).toLocaleDateString("es-MX")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${Number(factura.total).toLocaleString("es-MX")}</p>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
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
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
