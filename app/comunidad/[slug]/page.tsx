import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ArrowLeft, Calendar, Eye, Heart, Share2 } from "lucide-react"
import { CommentSection } from "@/components/comunidad/comment-section"

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const supabase = await createClient()
  const { data: publicacion } = await supabase
    .from("publicaciones_usuarios")
    .select("titulo, contenido")
    .eq("slug", params.slug)
    .single()

  if (!publicacion) return { title: "Publicación no encontrada" }

  return {
    title: `${publicacion.titulo} | Comunidad EvaFinanzas`,
    description: publicacion.contenido.slice(0, 160),
  }
}

export default async function PublicacionPage({ params }: { params: { slug: string } }) {
  const supabase = await createClient()

  // Obtener usuario actual
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Obtener publicación
  const { data: publicacion } = await supabase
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
        color
      )
    `,
    )
    .eq("slug", params.slug)
    .single()

  if (!publicacion) notFound()

  // Incrementar vistas
  await supabase
    .from("publicaciones_usuarios")
    .update({ vistas: publicacion.vistas + 1 })
    .eq("id", publicacion.id)

  // Obtener comentarios
  const { data: comentarios } = await supabase
    .from("comentarios")
    .select(
      `
      *,
      profiles!comentarios_user_id_fkey (
        nombre_completo,
        email
      )
    `,
    )
    .eq("publicacion_id", publicacion.id)
    .order("created_at", { ascending: false })

  const authorName = publicacion.profiles?.nombre_completo || publicacion.profiles?.email?.split("@")[0] || "Usuario"
  const authorInitials = authorName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <Link href="/comunidad" className="inline-flex items-center gap-2 text-sm font-medium hover:text-emerald-600">
            <ArrowLeft className="h-4 w-4" />
            Volver a la comunidad
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <article className="mx-auto max-w-4xl">
          {/* Header del artículo */}
          <div className="mb-8">
            <div className="mb-4 flex items-center gap-2">
              {publicacion.blog_categorias && (
                <Badge style={{ backgroundColor: publicacion.blog_categorias.color }}>
                  {publicacion.blog_categorias.nombre}
                </Badge>
              )}
              <Badge variant="outline">Comunidad</Badge>
            </div>

            <h1 className="mb-6 text-balance text-4xl font-bold tracking-tight md:text-5xl">{publicacion.titulo}</h1>

            {/* Info del autor */}
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-emerald-100 text-emerald-700">{authorInitials}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{authorName}</p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(publicacion.created_at).toLocaleDateString("es-MX", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="h-4 w-4" />
                      {publicacion.vistas} vistas
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                  <Heart className="h-4 w-4" />
                  {publicacion.likes}
                </Button>
                <Button variant="outline" size="sm">
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Imagen destacada */}
            {publicacion.imagen && (
              <div className="relative mb-8 h-96 overflow-hidden rounded-lg">
                <Image
                  src={publicacion.imagen || "/placeholder.svg"}
                  alt={publicacion.titulo}
                  fill
                  className="object-cover"
                />
              </div>
            )}
          </div>

          {/* Contenido */}
          <div className="prose prose-lg max-w-none mb-12">
            <div className="whitespace-pre-wrap text-pretty leading-relaxed">{publicacion.contenido}</div>
          </div>

          {/* Sección de comentarios */}
          <div className="border-t border-border pt-12">
            <CommentSection publicacionId={publicacion.id} comentarios={comentarios || []} currentUserId={user?.id} />
          </div>
        </article>
      </main>
    </div>
  )
}
