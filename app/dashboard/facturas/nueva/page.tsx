import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { AlertCircle } from "lucide-react"
import { InvoiceForm } from "@/components/facturas/invoice-form"

export default async function NuevaFacturaPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const { data: clientes } = await supabase.from("clientes").select("id, nombre").eq("user_id", user.id).order("nombre")

  if (!clientes || clientes.length === 0) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card className="border-orange-200">
          <CardHeader>
            <div className="flex items-center gap-3">
              <AlertCircle className="h-6 w-6 text-orange-600" />
              <CardTitle>No hay clientes registrados</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">Necesitas registrar al menos un cliente antes de crear una factura.</p>
            <Link
              href="/dashboard/clientes/nuevo"
              className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
              Registrar Cliente
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-5xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">Nueva Factura</h1>
        <p className="text-muted-foreground">Crea una nueva factura para tus clientes</p>
      </div>

      <InvoiceForm clientes={clientes} />
    </div>
  )
}
