"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import { Loader2, Upload, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface CommunityPostFormProps {
  categorias: Array<{
    id: string
    nombre: string
    slug: string
  }>
}

export function CommunityPostForm({ categorias }: CommunityPostFormProps) {
  const router = useRouter()
  const supabase = createClient()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [formData, setFormData] = useState({
    titulo: "",
    contenido: "",
    categoria_id: "",
    imagen: "",
  })

  const generateSlug = (titulo: string) => {
    return titulo
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingImage(true)
    try {
      const formDataUpload = new FormData()
      formDataUpload.append("file", file)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formDataUpload,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Error al subir imagen")
      }

      const data = await response.json()
      setFormData((prev) => ({ ...prev, imagen: data.url }))

      toast({
        title: "Imagen subida",
        description: "La imagen se ha subido correctamente",
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setUploadingImage(false)
    }
  }

  const handleRemoveImage = async () => {
    if (!formData.imagen) return

    try {
      await fetch(`/api/delete?url=${encodeURIComponent(formData.imagen)}`, {
        method: "DELETE",
      })

      setFormData((prev) => ({ ...prev, imagen: "" }))

      toast({
        title: "Imagen eliminada",
        description: "La imagen se ha eliminado correctamente",
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("No autenticado")

      const slug = generateSlug(formData.titulo)

      const { error } = await supabase.from("publicaciones_usuarios").insert({
        user_id: user.id,
        titulo: formData.titulo,
        slug: slug,
        contenido: formData.contenido,
        categoria_id: formData.categoria_id || null,
        imagen: formData.imagen || null,
        publicado: true,
        aprobado: true,
      })

      if (error) throw error

      toast({
        title: "Publicación creada",
        description: "Tu publicación se ha creado correctamente",
      })

      router.push("/dashboard/comunidad")
      router.refresh()
    } catch (error) {
      console.error("Error al crear publicación:", error)
      toast({
        title: "Error",
        description: "Error al crear la publicación. Intenta de nuevo.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Detalles de la publicación</CardTitle>
        <CardDescription>Comparte tu experiencia, tips o estrategias financieras</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="titulo">Título *</Label>
            <Input
              id="titulo"
              placeholder="Ej: Cómo ahorré $10,000 en 3 meses"
              value={formData.titulo}
              onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="categoria">Categoría</Label>
            <Select
              value={formData.categoria_id}
              onValueChange={(value) => setFormData({ ...formData, categoria_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona una categoría" />
              </SelectTrigger>
              <SelectContent>
                {categorias.map((categoria) => (
                  <SelectItem key={categoria.id} value={categoria.id}>
                    {categoria.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contenido">Contenido *</Label>
            <Textarea
              id="contenido"
              placeholder="Escribe tu historia, tips o experiencia..."
              value={formData.contenido}
              onChange={(e) => setFormData({ ...formData, contenido: e.target.value })}
              rows={12}
              className="resize-none"
              required
            />
            <p className="text-xs text-muted-foreground">Mínimo 100 caracteres</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="imagen">Imagen (opcional)</Label>
            {formData.imagen ? (
              <div className="relative">
                <img
                  src={formData.imagen || "/placeholder.svg"}
                  alt="Imagen de publicación"
                  className="w-full h-48 object-cover rounded-md"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2"
                  onClick={handleRemoveImage}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="border-2 border-dashed rounded-md p-6 text-center">
                <Input
                  id="imagen"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                  className="hidden"
                />
                <Label htmlFor="imagen" className="cursor-pointer flex flex-col items-center gap-2">
                  {uploadingImage ? (
                    <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
                  ) : (
                    <Upload className="h-10 w-10 text-muted-foreground" />
                  )}
                  <span className="text-sm text-muted-foreground">
                    {uploadingImage ? "Subiendo..." : "Click para subir imagen"}
                  </span>
                  <span className="text-xs text-muted-foreground">PNG, JPG hasta 5MB</span>
                </Label>
              </div>
            )}
          </div>

          <div className="flex gap-4">
            <Button type="submit" disabled={isSubmitting || formData.contenido.length < 100}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSubmitting ? "Publicando..." : "Publicar"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()} disabled={isSubmitting}>
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
