"use client"

import type React from "react"

import { useState } from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Heart, Trash2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface Comment {
  id: string
  contenido: string
  likes: number
  created_at: string
  user_id: string
  profiles?: {
    nombre_completo?: string
    email?: string
  }
}

interface CommentSectionProps {
  publicacionId?: string
  articuloId?: string
  comentarios: Comment[]
  currentUserId?: string
}

export function CommentSection({ publicacionId, articuloId, comentarios, currentUserId }: CommentSectionProps) {
  const [newComment, setNewComment] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || !currentUserId) return

    setIsSubmitting(true)
    try {
      const { error } = await supabase.from("comentarios").insert({
        contenido: newComment,
        user_id: currentUserId,
        publicacion_id: publicacionId,
        articulo_id: articuloId,
      })

      if (error) throw error

      setNewComment("")
      router.refresh()
    } catch (error) {
      console.error("Error al crear comentario:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (commentId: string) => {
    try {
      const { error } = await supabase.from("comentarios").delete().eq("id", commentId)

      if (error) throw error
      router.refresh()
    } catch (error) {
      console.error("Error al eliminar comentario:", error)
    }
  }

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold">Comentarios ({comentarios.length})</h3>

      {/* Formulario de nuevo comentario */}
      {currentUserId ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            placeholder="Escribe tu comentario..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={3}
            className="resize-none"
          />
          <Button type="submit" disabled={isSubmitting || !newComment.trim()}>
            {isSubmitting ? "Publicando..." : "Publicar comentario"}
          </Button>
        </form>
      ) : (
        <Card>
          <CardContent className="py-6 text-center">
            <p className="mb-4 text-muted-foreground">Inicia sesión para comentar</p>
            <Button asChild>
              <a href="/auth/login">Iniciar sesión</a>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Lista de comentarios */}
      <div className="space-y-4">
        {comentarios.map((comentario) => {
          const authorName =
            comentario.profiles?.nombre_completo || comentario.profiles?.email?.split("@")[0] || "Usuario"
          const authorInitials = authorName
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2)
          const isOwner = currentUserId === comentario.user_id

          return (
            <Card key={comentario.id}>
              <CardContent className="pt-6">
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-emerald-100 text-emerald-700">{authorInitials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{authorName}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(comentario.created_at).toLocaleDateString("es-MX", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                  {isOwner && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(comentario.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <p className="mb-3 text-pretty">{comentario.contenido}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <button className="flex items-center gap-1 transition-colors hover:text-foreground">
                    <Heart className="h-4 w-4" />
                    {comentario.likes}
                  </button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
