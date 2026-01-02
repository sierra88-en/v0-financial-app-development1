import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, PenSquare } from "lucide-react"
import { PostCard } from "@/components/comunidad/post-card"

export const metadata = {
  title: "Comunidad | EvaFinanzas",
  description: "Comparte tus experiencias financieras y aprende de otros usuarios de EvaFinanzas.",
}

export default async function ComunidadPage() {
  const supabase = await createClient()

  // Obtener usuario actual
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Obtener publicaciones de usuarios con conteo de comentarios
  const { data: publicaciones } = await supabase
    .from("publicaciones_usuarios")
    .select(
      `
      *,
      profiles!publicaciones_usuarios_user_id_fkey (
        nombre_completo,
        email
      ),
      blog_categorias (
        nombre,
        slug,
        color
      )
    `,
    )
    .eq("publicado", true)
    .eq("aprobado", true)
    .order("created_at", { ascending: false })
    .limit(20)

  // Obtener conteo de comentarios para cada publicación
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

  const { data: categorias } = await supabase.from("blog_categorias").select("*").order("nombre")

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600">
                <span className="text-xl font-bold text-white">E</span>
              </div>
              <span className="text-2xl font-bold text-emerald-600">EvaFinanzas</span>
            </Link>
            <nav className="hidden gap-6 md:flex">
              <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground">
                Inicio
              </Link>
              <Link href="/blog" className="text-sm font-medium text-muted-foreground hover:text-foreground">
                Blog
              </Link>
              <Link href="/comunidad" className="text-sm font-medium text-emerald-600">
                Comunidad
              </Link>
              {user ? (
                <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-foreground">
                  Dashboard
                </Link>
              ) : (
                <Link href="/auth/login" className="text-sm font-medium text-muted-foreground hover:text-foreground">
                  Iniciar Sesión
                </Link>
              )}
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-balance text-4xl font-bold tracking-tight md:text-5xl">
            <span className="text-emerald-600">Comunidad</span> EvaFinanzas
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-pretty text-lg text-muted-foreground">
            Comparte tus experiencias, tips y estrategias financieras. Aprende de otros usuarios y construye tu camino
            hacia la libertad financiera.
          </p>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            {user ? (
              <Link href="/dashboard/comunidad/nueva">
                <Button size="lg" className="gap-2">
                  <PenSquare className="h-5 w-5" />
                  Crear publicación
                </Button>
              </Link>
            ) : (
              <Link href="/auth/registro">
                <Button size="lg" className="gap-2">
                  <PenSquare className="h-5 w-5" />
                  Únete y publica
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Buscador y filtros */}
        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Buscar publicaciones..." className="pl-10" />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm">
              Todas
            </Button>
            {categorias?.map((categoria) => (
              <Button key={categoria.id} variant="outline" size="sm">
                {categoria.nombre}
              </Button>
            ))}
          </div>
        </div>

        {/* Grid de publicaciones */}
        {publicacionesConComentarios.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {publicacionesConComentarios.map((publicacion) => (
              <PostCard key={publicacion.id} post={publicacion} />
            ))}
          </div>
        ) : (
          <div className="py-12 text-center">
            <p className="mb-4 text-lg text-muted-foreground">Aún no hay publicaciones en la comunidad</p>
            {user && (
              <Link href="/dashboard/comunidad/nueva">
                <Button>Sé el primero en publicar</Button>
              </Link>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-border bg-card py-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">© 2025 EvaFinanzas. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  )
}
