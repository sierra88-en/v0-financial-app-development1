import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PenSquare, Eye, Heart, MessageCircle, Edit, Trash2 } from "lucide-react"

export default async function MisPublicacionesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  // Obtener publicaciones del usuario
  const { data: publicaciones } = await supabase
    .from("publicaciones_usuarios")
    .select(
      `
      *,
      blog_categorias (
        nombre,
        color
      )
    `,
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  // Obtener conteo de comentarios
  const publicacionesConComentarios = await Promise.all(
    (publicaciones || []).map(async (pub) => {
      const { count } = await supabase
        .from("comentarios")
        .select("*", { count: "exact", head: true })
        .eq("publicacion_id", pub.id)

      return {
        ...pub,
        comentarios_count: count || 0,
      }
    }),
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Mis Publicaciones</h1>
          <p className="text-muted-foreground">Gestiona tus publicaciones en la comunidad</p>
        </div>
        <Link href="/dashboard/comunidad/nueva">
          <Button className="gap-2">
            <PenSquare className="h-4 w-4" />
            Nueva publicación
          </Button>
        </Link>
      </div>

      {publicacionesConComentarios.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          {publicacionesConComentarios.map((publicacion) => (
            <Card key={publicacion.id}>
              <CardHeader>
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {publicacion.blog_categorias && (
                      <Badge style={{ backgroundColor: publicacion.blog_categorias.color }}>
                        {publicacion.blog_categorias.nombre}
                      </Badge>
                    )}
                    <Badge variant={publicacion.aprobado ? "default" : "secondary"}>
                      {publicacion.aprobado ? "Aprobada" : "Pendiente"}
                    </Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/dashboard/comunidad/${publicacion.id}/editar`}>
                        <Edit className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <CardTitle className="text-balance">{publicacion.titulo}</CardTitle>
                <CardDescription className="text-pretty">
                  {publicacion.contenido.slice(0, 100)}
                  {publicacion.contenido.length > 100 ? "..." : ""}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    {publicacion.vistas}
                  </div>
                  <div className="flex items-center gap-1">
                    <Heart className="h-4 w-4" />
                    {publicacion.likes}
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageCircle className="h-4 w-4" />
                    {publicacion.comentarios_count}
                  </div>
                </div>
                <div className="mt-4">
                  <Link href={`/comunidad/${publicacion.slug}`}>
                    <Button variant="outline" className="w-full bg-transparent">
                      Ver publicación
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <PenSquare className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="mb-2 text-lg font-semibold">No tienes publicaciones</h3>
            <p className="mb-4 text-muted-foreground">Comparte tu experiencia con la comunidad</p>
            <Link href="/dashboard/comunidad/nueva">
              <Button>Crear mi primera publicación</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
