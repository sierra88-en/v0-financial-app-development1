"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface ClientFormProps {
  cliente?: {
    id: string
    nombre: string
    email?: string
    telefono?: string
    rfc?: string
    direccion?: string
    ciudad?: string
    estado?: string
    codigo_postal?: string
  }
}

export function ClientForm({ cliente }: ClientFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    nombre: cliente?.nombre || "",
    email: cliente?.email || "",
    telefono: cliente?.telefono || "",
    rfc: cliente?.rfc || "",
    direccion: cliente?.direccion || "",
    ciudad: cliente?.ciudad || "",
    estado: cliente?.estado || "",
    codigo_postal: cliente?.codigo_postal || "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setError("Debes iniciar sesión")
      setIsLoading(false)
      return
    }

    try {
      const data = {
        user_id: user.id,
        ...formData,
      }

      if (cliente) {
        const { error } = await supabase.from("clientes").update(data).eq("id", cliente.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from("clientes").insert(data)
        if (error) throw error
      }

      router.push("/dashboard/clientes")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="nombre">Nombre / Razón Social *</Label>
        <Input
          id="nombre"
          placeholder="Nombre del cliente o empresa"
          required
          value={formData.nombre}
          onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="email">Correo Electrónico</Label>
          <Input
            id="email"
            type="email"
            placeholder="cliente@ejemplo.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="telefono">Teléfono</Label>
          <Input
            id="telefono"
            placeholder="55 1234 5678"
            value={formData.telefono}
            onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="rfc">RFC</Label>
        <Input
          id="rfc"
          placeholder="XAXX010101000"
          value={formData.rfc}
          onChange={(e) => setFormData({ ...formData, rfc: e.target.value.toUpperCase() })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="direccion">Dirección</Label>
        <Textarea
          id="direccion"
          placeholder="Calle, número, colonia..."
          rows={2}
          value={formData.direccion}
          onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="ciudad">Ciudad</Label>
          <Input
            id="ciudad"
            placeholder="Ciudad de México"
            value={formData.ciudad}
            onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="estado">Estado</Label>
          <Input
            id="estado"
            placeholder="CDMX"
            value={formData.estado}
            onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="codigo_postal">Código Postal</Label>
          <Input
            id="codigo_postal"
            placeholder="01000"
            value={formData.codigo_postal}
            onChange={(e) => setFormData({ ...formData, codigo_postal: e.target.value })}
          />
        </div>
      </div>

      {error && <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>}

      <div className="flex gap-3">
        <Button type="submit" disabled={isLoading} className="bg-emerald-600 hover:bg-emerald-700">
          {isLoading ? "Guardando..." : cliente ? "Actualizar" : "Guardar"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
