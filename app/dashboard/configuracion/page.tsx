import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { CurrentPlanCard } from "@/components/premium/current-plan-card"

export default async function ConfiguracionPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  const { data: subscription } = await supabase
    .from("subscription_plans")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .single()

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Configuración</h1>
        <p className="text-muted-foreground">Administra tu cuenta y preferencias</p>
      </div>

      {subscription && (
        <CurrentPlanCard
          planType={subscription.plan_type as "basico" | "pro" | "empresarial"}
          isActive={subscription.is_active}
          expiresAt={subscription.expires_at}
        />
      )}

      <Card>
        <CardHeader>
          <CardTitle>Información Personal</CardTitle>
          <CardDescription>Actualiza tu información de perfil</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="nombre">Nombre Completo</Label>
              <Input id="nombre" defaultValue={profile?.nombre_completo || ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Correo Electrónico</Label>
              <Input id="email" type="email" defaultValue={user.email || ""} disabled />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="empresa">Nombre de Empresa</Label>
              <Input id="empresa" defaultValue={profile?.nombre_empresa || ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="telefono">Teléfono</Label>
              <Input id="telefono" defaultValue={profile?.telefono || ""} />
            </div>
          </div>
          <Button className="bg-emerald-600 hover:bg-emerald-700">Guardar Cambios</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preferencias de la Aplicación</CardTitle>
          <CardDescription>Personaliza tu experiencia en EvaFinanzas</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Notificaciones por Email</p>
              <p className="text-sm text-muted-foreground">Recibe actualizaciones sobre tus finanzas</p>
            </div>
            <Button variant="outline">Configurar</Button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Tema de la Aplicación</p>
              <p className="text-sm text-muted-foreground">Elige entre modo claro u oscuro</p>
            </div>
            <Button variant="outline">Cambiar</Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-orange-200">
        <CardHeader>
          <CardTitle className="text-orange-700">Zona de Peligro</CardTitle>
          <CardDescription>Acciones irreversibles en tu cuenta</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Exportar Datos</p>
              <p className="text-sm text-muted-foreground">Descarga todos tus datos en formato CSV</p>
            </div>
            <Button variant="outline">Exportar</Button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Eliminar Cuenta</p>
              <p className="text-sm text-muted-foreground">Elimina permanentemente tu cuenta y todos tus datos</p>
            </div>
            <Button variant="destructive">Eliminar</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
