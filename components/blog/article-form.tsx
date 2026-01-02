"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { Loader2, Upload, X } from "lucide-react"

interface ArticleFormProps {
  categorias: Array<{
    id: string
    nombre: string
    slug: string
  }>
  articulo?: any
}

export function ArticleForm({ categorias, articulo }: ArticleFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)

  const [formData, setFormData] = useState({
    titulo: articulo?.titulo || "",
    slug: articulo?.slug || "",
    resumen: articulo?.resumen || "",
    contenido: articulo?.contenido || "",
    categoria_id: articulo?.categoria_id || "",
    imagen_portada: articulo?.imagen_portada || "",
    video_url: articulo?.video_url || "",
    publicado: articulo?.publicado || false,
    meta_titulo: articulo?.meta_titulo || "",
    meta_descripcion: articulo?.meta_descripcion || "",
    tags: articulo?.tags?.join(", ") || "",
  })

  const generateSlug = (titulo: string) => {
    return titulo
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
  }

  const handleTituloChange = (titulo: string) => {
    setFormData({
      ...formData,
      titulo,
      slug: generateSlug(titulo),
      meta_titulo: titulo,
    })
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingImage(true)
    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Error al subir imagen")
      }

      const data = await response.json()
      setFormData((prev) => ({ ...prev, imagen_portada: data.url }))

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
    if (!formData.imagen_portada) return

    try {
      await fetch(`/api/delete?url=${encodeURIComponent(formData.imagen_portada)}`, {
        method: "DELETE",
      })

      setFormData((prev) => ({ ...prev, imagen_portada: "" }))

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
    setLoading(true)

    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        toast({
          title: "Error",
          description: "Debes iniciar sesión",
          variant: "destructive",
        })
        return
      }

      const tagsArray = formData.tags
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t)

      const articleData = {
        ...formData,
        tags: tagsArray,
        user_id: user.id,
        fecha_publicacion: formData.publicado ? new Date().toISOString() : null,
      }

      if (articulo) {
        const { error } = await supabase.from("blog_articulos").update(articleData).eq("id", articulo.id)

        if (error) throw error

        toast({
          title: "Artículo actualizado",
          description: "El artículo se ha actualizado correctamente",
        })
      } else {
        const { error } = await supabase.from("blog_articulos").insert([articleData])

        if (error) throw error

        toast({
          title: "Artículo creado",
          description: "El artículo se ha creado correctamente",
        })
      }

      router.push("/dashboard/blog")
      router.refresh()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Contenido del Artículo</CardTitle>
              <CardDescription>Escribe el contenido principal de tu artículo</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="titulo">Título *</Label>
                <Input
                  id="titulo"
                  value={formData.titulo}
                  onChange={(e) => handleTituloChange(e.target.value)}
                  placeholder="Ej: 5 Tips para Mejorar tus Finanzas"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">URL (slug)</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="5-tips-finanzas"
                />
                <p className="text-xs text-muted-foreground">Se genera automáticamente del título</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="resumen">Resumen *</Label>
                <Textarea
                  id="resumen"
                  value={formData.resumen}
                  onChange={(e) => setFormData({ ...formData, resumen: e.target.value })}
                  placeholder="Breve descripción del artículo..."
                  rows={3}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contenido">Contenido *</Label>
                <Textarea
                  id="contenido"
                  value={formData.contenido}
                  onChange={(e) => setFormData({ ...formData, contenido: e.target.value })}
                  placeholder="Escribe el contenido completo del artículo..."
                  rows={15}
                  required
                />
                <p className="text-xs text-muted-foreground">Puedes usar Markdown para dar formato</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuración</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="categoria">Categoría *</Label>
                <Select
                  value={formData.categoria_id}
                  onValueChange={(value) => setFormData({ ...formData, categoria_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {categorias.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="publicado">Publicar artículo</Label>
                <Switch
                  id="publicado"
                  checked={formData.publicado}
                  onCheckedChange={(checked) => setFormData({ ...formData, publicado: checked })}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Multimedia</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="imagen">Imagen de portada</Label>
                {formData.imagen_portada ? (
                  <div className="relative">
                    <img
                      src={formData.imagen_portada || "/placeholder.svg"}
                      alt="Portada"
                      className="w-full h-32 object-cover rounded-md"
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
                  <div className="border-2 border-dashed rounded-md p-4 text-center">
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
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                      ) : (
                        <Upload className="h-8 w-8 text-muted-foreground" />
                      )}
                      <span className="text-sm text-muted-foreground">
                        {uploadingImage ? "Subiendo..." : "Click para subir imagen"}
                      </span>
                    </Label>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="video">URL de video (YouTube embed)</Label>
                <Input
                  id="video"
                  value={formData.video_url}
                  onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                  placeholder="https://www.youtube.com/embed/..."
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>SEO</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="meta_titulo">Meta título</Label>
                <Input
                  id="meta_titulo"
                  value={formData.meta_titulo}
                  onChange={(e) => setFormData({ ...formData, meta_titulo: e.target.value })}
                  placeholder="Título para Google"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="meta_descripcion">Meta descripción</Label>
                <Textarea
                  id="meta_descripcion"
                  value={formData.meta_descripcion}
                  onChange={(e) => setFormData({ ...formData, meta_descripcion: e.target.value })}
                  placeholder="Descripción para Google"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tags">Tags (separados por comas)</Label>
                <Input
                  id="tags"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="finanzas, ahorro, tips"
                />
              </div>
            </CardContent>
          </Card>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {articulo ? "Actualizar artículo" : "Crear artículo"}
          </Button>
        </div>
      </div>
    </form>
  )
}
