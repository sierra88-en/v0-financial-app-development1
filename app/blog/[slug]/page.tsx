import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Eye, ArrowLeft, Share2 } from "lucide-react"
import Image from "next/image"

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const supabase = await createClient()
  const { data: articulo } = await supabase
    .from("blog_articulos")
    .select("meta_titulo, meta_descripcion, titulo")
    .eq("slug", params.slug)
    .eq("publicado", true)
    .single()

  if (!articulo) return {}

  return {
    title: articulo.meta_titulo || articulo.titulo,
    description: articulo.meta_descripcion,
  }
}

export default async function ArticuloPage({ params }: { params: { slug: string } }) {
  const supabase = await createClient()

  const { data: articulo } = await supabase
    .from("blog_articulos")
    .select(`
      *,
      blog_categorias (
        nombre,
        slug,
        color
      )
    `)
    .eq("slug", params.slug)
    .eq("publicado", true)
    .single()

  if (!articulo) {
    notFound()
  }

  // Incrementar vistas
  await supabase
    .from("blog_articulos")
    .update({ vistas: articulo.vistas + 1 })
    .eq("id", articulo.id)

  // Obtener artículos relacionados
  const { data: relacionados } = await supabase
    .from("blog_articulos")
    .select(`
      *,
      blog_categorias (
        nombre,
        color
      )
    `)
    .eq("publicado", true)
    .eq("categoria_id", articulo.categoria_id)
    .neq("id", articulo.id)
    .limit(3)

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
              <Link href="/blog" className="text-sm font-medium text-emerald-600">
                Blog
              </Link>
              <Link href="/auth/login" className="text-sm font-medium text-muted-foreground hover:text-foreground">
                Iniciar Sesión
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        {/* Botón volver */}
        <Link href="/blog">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver al blog
          </Button>
        </Link>

        <article className="mx-auto max-w-4xl">
          {/* Header del artículo */}
          <div className="mb-8">
            <Badge className="mb-4" style={{ backgroundColor: articulo.blog_categorias?.color }}>
              {articulo.blog_categorias?.nombre}
            </Badge>
            <h1 className="mb-4 text-balance text-4xl font-bold tracking-tight md:text-5xl">{articulo.titulo}</h1>
            <p className="mb-6 text-pretty text-xl text-muted-foreground">{articulo.resumen}</p>

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                {new Date(articulo.fecha_publicacion).toLocaleDateString("es-MX", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </div>
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                {articulo.vistas} vistas
              </div>
              <Button variant="outline" size="sm" className="ml-auto bg-transparent">
                <Share2 className="mr-2 h-4 w-4" />
                Compartir
              </Button>
            </div>
          </div>

          {/* Imagen de portada */}
          {articulo.imagen_portada && (
            <div className="relative mb-8 h-96 overflow-hidden rounded-lg">
              <Image
                src={articulo.imagen_portada || "/placeholder.svg"}
                alt={articulo.titulo}
                fill
                className="object-cover"
              />
            </div>
          )}

          {/* Contenido del artículo */}
          <Card className="mb-8">
            <CardContent className="prose prose-lg max-w-none p-8 dark:prose-invert">
              <div dangerouslySetInnerHTML={{ __html: articulo.contenido.replace(/\n/g, "<br />") }} />
            </CardContent>
          </Card>

          {/* Video embebido si existe */}
          {articulo.video_url && (
            <Card className="mb-8">
              <CardContent className="p-6">
                <h3 className="mb-4 text-xl font-semibold">Video relacionado</h3>
                <div className="aspect-video">
                  <iframe
                    src={articulo.video_url}
                    title={articulo.titulo}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full rounded-lg"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tags */}
          {articulo.tags && articulo.tags.length > 0 && (
            <div className="mb-8 flex flex-wrap gap-2">
              {articulo.tags.map((tag: string) => (
                <Badge key={tag} variant="secondary">
                  #{tag}
                </Badge>
              ))}
            </div>
          )}

          {/* CTA */}
          <Card className="mb-12 bg-emerald-50 dark:bg-emerald-950/20">
            <CardContent className="p-8 text-center">
              <h3 className="mb-2 text-2xl font-bold">¿Listo para tomar control de tus finanzas?</h3>
              <p className="mb-4 text-muted-foreground">
                Empieza a usar EvaFinanzas gratis y lleva tu contabilidad al siguiente nivel.
              </p>
              <Link href="/auth/registro">
                <Button size="lg">Crear cuenta gratis</Button>
              </Link>
            </CardContent>
          </Card>

          {/* Artículos relacionados */}
          {relacionados && relacionados.length > 0 && (
            <div>
              <h2 className="mb-6 text-2xl font-bold">Artículos relacionados</h2>
              <div className="grid gap-6 md:grid-cols-3">
                {relacionados.map((rel) => (
                  <Card key={rel.id} className="flex flex-col">
                    <div className="relative h-40">
                      <Image
                        src={rel.imagen_portada || "/placeholder.svg"}
                        alt={rel.titulo}
                        fill
                        className="rounded-t-lg object-cover"
                      />
                    </div>
                    <CardContent className="flex-1 p-4">
                      <Badge className="mb-2" style={{ backgroundColor: rel.blog_categorias?.color }}>
                        {rel.blog_categorias?.nombre}
                      </Badge>
                      <h3 className="mb-2 text-balance font-semibold">{rel.titulo}</h3>
                      <Link href={`/blog/${rel.slug}`}>
                        <Button variant="link" className="p-0">
                          Leer más →
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </article>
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
