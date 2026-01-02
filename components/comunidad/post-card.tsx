import Link from "next/link"
import Image from "next/image"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Heart, MessageCircle, Eye } from "lucide-react"

interface PostCardProps {
  post: {
    id: string
    titulo: string
    slug: string
    contenido: string
    imagen?: string
    vistas: number
    likes: number
    created_at: string
    profiles?: {
      nombre_completo?: string
      email?: string
    }
    blog_categorias?: {
      nombre: string
      color: string
    }
    comentarios_count?: number
  }
  showAuthor?: boolean
}

export function PostCard({ post, showAuthor = true }: PostCardProps) {
  const authorName = post.profiles?.nombre_completo || post.profiles?.email?.split("@")[0] || "Usuario"
  const authorInitials = authorName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  // Extraer preview del contenido (primeros 150 caracteres)
  const preview = post.contenido.slice(0, 150) + (post.contenido.length > 150 ? "..." : "")

  return (
    <Card className="flex flex-col overflow-hidden transition-shadow hover:shadow-lg">
      {post.imagen && (
        <div className="relative h-48">
          <Image src={post.imagen || "/placeholder.svg"} alt={post.titulo} fill className="object-cover" />
        </div>
      )}
      <CardHeader>
        <div className="mb-2 flex items-center justify-between">
          {post.blog_categorias && (
            <Badge className="w-fit" style={{ backgroundColor: post.blog_categorias.color }}>
              {post.blog_categorias.nombre}
            </Badge>
          )}
          <Badge variant="outline" className="text-xs">
            Comunidad
          </Badge>
        </div>
        <CardTitle className="text-balance text-xl">{post.titulo}</CardTitle>
        <CardDescription className="text-pretty">{preview}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto">
        {showAuthor && (
          <div className="mb-4 flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-emerald-100 text-xs text-emerald-700">{authorInitials}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-sm font-medium">{authorName}</span>
              <span className="text-xs text-muted-foreground">
                {new Date(post.created_at).toLocaleDateString("es-MX", {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>
        )}
        <div className="mb-4 flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Eye className="h-4 w-4" />
            {post.vistas}
          </div>
          <div className="flex items-center gap-1">
            <Heart className="h-4 w-4" />
            {post.likes}
          </div>
          <div className="flex items-center gap-1">
            <MessageCircle className="h-4 w-4" />
            {post.comentarios_count || 0}
          </div>
        </div>
        <Link href={`/comunidad/${post.slug}`}>
          <button className="w-full rounded-md border border-input bg-transparent px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground">
            Leer más
          </button>
        </Link>
      </CardContent>
    </Card>
  )
}
