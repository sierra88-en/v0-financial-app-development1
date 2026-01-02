import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, Eye, Calendar } from "lucide-react"
import Image from "next/image"

export default async function DashboardBlogPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: articulos } = await supabase
    .from("blog_articulos")
    .select(`
      *,
      blog_categorias (
        nombre,
        color
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  const publicados = articulos?.filter((a) => a.publicado).length || 0
  const borradores = articulos?.filter((a) => !a.publicado).length || 0
  const totalVistas = articulos?.reduce((sum, a) => sum + a.vistas, 0) || 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestión del Blog</h1>
          <p className="text-muted-foreground">Crea y administra artículos para tu blog</p>
        </div>
        <Link href="/dashboard/blog/nuevo">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Artículo
          </Button>
        </Link>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Artículos Publicados</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{publicados}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Borradores</CardTitle>
            <Edit className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{borradores}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Vistas</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalVistas.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de artículos */}
      <Card>
        <CardHeader>
          <CardTitle>Tus Artículos</CardTitle>
          <CardDescription>Administra todos tus artículos del blog</CardDescription>
        </CardHeader>
        <CardContent>
          {!articulos || articulos.length === 0 ? (
            <div className="py-12 text-center">
              <p className="mb-4 text-muted-foreground">Aún no has creado ningún artículo</p>
              <Link href="/dashboard/blog/nuevo">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Crear tu primer artículo
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {articulos.map((articulo) => (
                <div
                  key={articulo.id}
                  className="flex items-center gap-4 rounded-lg border border-border p-4 transition-colors hover:bg-accent"
                >
                  {articulo.imagen_portada && (
                    <div className="relative h-20 w-32 flex-shrink-0 overflow-hidden rounded">
                      <Image
                        src={articulo.imagen_portada || "/placeholder.svg"}
                        alt={articulo.titulo}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <h3 className="font-semibold">{articulo.titulo}</h3>
                      {articulo.publicado ? (
                        <Badge variant="default">Publicado</Badge>
                      ) : (
                        <Badge variant="secondary">Borrador</Badge>
                      )}
                      <Badge style={{ backgroundColor: articulo.blog_categorias?.color }}>
                        {articulo.blog_categorias?.nombre}
                      </Badge>
                    </div>
                    <p className="mb-2 text-sm text-muted-foreground">{articulo.resumen}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(articulo.created_at).toLocaleDateString("es-MX")}
                      </div>
                      <div className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {articulo.vistas} vistas
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {articulo.publicado && (
                      <Link href={`/blog/${articulo.slug}`} target="_blank">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                    )}
                    <Link href={`/dashboard/blog/${articulo.id}/editar`}>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button variant="outline" size="sm">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
