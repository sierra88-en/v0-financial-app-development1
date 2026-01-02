"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface Categoria {
  id: string
  nombre: string
  color: string
}

interface TransactionFormProps {
  tipo: "ingreso" | "gasto"
  categorias: Categoria[]
  transaccion?: {
    id: string
    monto: number
    descripcion: string
    categoria_id: string
    fecha: string
    metodo_pago?: string
    notas?: string
  }
}

export function TransactionForm({ tipo, categorias, transaccion }: TransactionFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    monto: transaccion?.monto.toString() || "",
    descripcion: transaccion?.descripcion || "",
    categoria_id: transaccion?.categoria_id || "",
    fecha: transaccion?.fecha || new Date().toISOString().split("T")[0],
    metodo_pago: transaccion?.metodo_pago || "",
    notas: transaccion?.notas || "",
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
        tipo,
        monto: Number.parseFloat(formData.monto),
        descripcion: formData.descripcion,
        categoria_id: formData.categoria_id || null,
        fecha: formData.fecha,
        metodo_pago: formData.metodo_pago || null,
        notas: formData.notas || null,
      }

      if (transaccion) {
        // Actualizar
        const { error } = await supabase.from("transacciones").update(data).eq("id", transaccion.id)
        if (error) throw error
      } else {
        // Crear
        const { error } = await supabase.from("transacciones").insert(data)
        if (error) throw error
      }

      router.push("/dashboard/transacciones")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="monto">Monto (MXN) *</Label>
          <Input
            id="monto"
            type="number"
            step="0.01"
            placeholder="0.00"
            required
            value={formData.monto}
            onChange={(e) => setFormData({ ...formData, monto: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="fecha">Fecha *</Label>
          <Input
            id="fecha"
            type="date"
            required
            value={formData.fecha}
            onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="descripcion">Descripción *</Label>
        <Input
          id="descripcion"
          placeholder={`Ej: ${tipo === "ingreso" ? "Venta de producto" : "Pago de renta"}`}
          required
          value={formData.descripcion}
          onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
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
              {categorias.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: cat.color }} />
                    {cat.nombre}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="metodo_pago">Método de Pago</Label>
          <Select
            value={formData.metodo_pago}
            onValueChange={(value) => setFormData({ ...formData, metodo_pago: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecciona método" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="efectivo">Efectivo</SelectItem>
              <SelectItem value="tarjeta">Tarjeta</SelectItem>
              <SelectItem value="transferencia">Transferencia</SelectItem>
              <SelectItem value="cheque">Cheque</SelectItem>
              <SelectItem value="otro">Otro</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notas">Notas</Label>
        <Textarea
          id="notas"
          placeholder="Información adicional..."
          rows={3}
          value={formData.notas}
          onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
        />
      </div>

      {error && <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>}

      <div className="flex gap-3">
        <Button type="submit" disabled={isLoading} className="bg-emerald-600 hover:bg-emerald-700">
          {isLoading ? "Guardando..." : transaccion ? "Actualizar" : "Guardar"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
