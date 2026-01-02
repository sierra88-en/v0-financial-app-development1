import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Calendar, Clock, Eye, ArrowRight, Search } from "lucide-react"
import Image from "next/image"

export const metadata = {
  title: "Blog de Finanzas | EvaFinanzas",
  description: "Artículos, tips y guías sobre finanzas personales, impuestos, contabilidad y emprendimiento en México.",
}

export default async function BlogPage() {
  const supabase = await createClient()

  const { data: articulos } = await supabase
    .from("blog_articulos")
    .select(`
      *,
      blog_categorias (
        nombre,
        slug,
        color
      )
    `)
    .eq("publicado", true)
    .order("fecha_publicacion", { ascending: false })
    .limit(12)

  const { data: categorias } = await supabase.from("blog_categorias").select("*").order("nombre")

  const articuloDestacado = articulos?.[0]

  return (
    <div className="min-h-screen bg-background">
      {/* Header del Blog */}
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
        {/* Hero Section */}
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-balance text-4xl font-bold tracking-tight md:text-5xl">
            Blog de <span className="text-emerald-600">Finanzas</span>
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-pretty text-lg text-muted-foreground">
            Aprende a manejar mejor tu dinero con nuestros artículos, guías y tips sobre finanzas personales, impuestos
            y contabilidad en México.
          </p>

          {/* Buscador */}
          <div className="mx-auto max-w-xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Buscar artículos..." className="pl-10" />
            </div>
          </div>
        </div>

        {/* Categorías */}
        <div className="mb-12 flex flex-wrap justify-center gap-2">
          <Button variant="outline" size="sm">
            Todos
          </Button>
          {categorias?.map((categoria) => (
            <Button key={categoria.id} variant="outline" size="sm">
              {categoria.nombre}
            </Button>
          ))}
        </div>

        {/* Artículo Destacado */}
        {articuloDestacado && (
          <Card className="mb-12 overflow-hidden">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="relative h-64 md:h-auto">
                <Image
                  src={articuloDestacado.imagen_portada || "/placeholder.svg"}
                  alt={articuloDestacado.titulo}
                  fill
                  className="object-cover"
                />
              </div>
              <CardContent className="flex flex-col justify-center p-6 md:p-8">
                <Badge className="mb-3 w-fit" style={{ backgroundColor: articuloDestacado.blog_categorias?.color }}>
                  {articuloDestacado.blog_categorias?.nombre}
                </Badge>
                <h2 className="mb-3 text-balance text-2xl font-bold md:text-3xl">{articuloDestacado.titulo}</h2>
                <p className="mb-4 text-pretty text-muted-foreground">{articuloDestacado.resumen}</p>
                <div className="mb-4 flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {new Date(articuloDestacado.fecha_publicacion).toLocaleDateString("es-MX", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </div>
                  <div className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    {articuloDestacado.vistas} vistas
                  </div>
                </div>
                <Link href={`/blog/${articuloDestacado.slug}`}>
                  <Button className="w-fit">
                    Leer artículo
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </div>
          </Card>
        )}

        {/* Grid de Artículos */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articulos?.slice(1).map((articulo) => (
            <Card key={articulo.id} className="flex flex-col overflow-hidden transition-shadow hover:shadow-lg">
              <div className="relative h-48">
                <Image
                  src={articulo.imagen_portada || "/placeholder.svg"}
                  alt={articulo.titulo}
                  fill
                  className="object-cover"
                />
              </div>
              <CardHeader>
                <Badge className="mb-2 w-fit" style={{ backgroundColor: articulo.blog_categorias?.color }}>
                  {articulo.blog_categorias?.nombre}
                </Badge>
                <CardTitle className="text-balance text-xl">{articulo.titulo}</CardTitle>
                <CardDescription className="text-pretty">{articulo.resumen}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto">
                <div className="mb-4 flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {new Date(articulo.fecha_publicacion).toLocaleDateString("es-MX", {
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                  <div className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    {articulo.vistas}
                  </div>
                </div>
                <Link href={`/blog/${articulo.slug}`}>
                  <Button variant="outline" className="w-full bg-transparent">
                    Leer más
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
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
