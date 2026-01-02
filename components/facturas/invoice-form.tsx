"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, Trash2, Save } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface Cliente {
  id: string
  nombre: string
}

interface InvoiceItem {
  id: string
  descripcion: string
  cantidad: number
  precio_unitario: number
  subtotal: number
}

interface InvoiceFormProps {
  clientes: Cliente[]
}

export function InvoiceForm({ clientes }: InvoiceFormProps) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)

  const [clienteId, setClienteId] = useState("")
  const [numeroFactura, setNumeroFactura] = useState(`FAC-${Date.now()}`)
  const [fechaEmision, setFechaEmision] = useState(new Date().toISOString().split("T")[0])
  const [fechaVencimiento, setFechaVencimiento] = useState("")
  const [notas, setNotas] = useState("")
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: "1", descripcion: "", cantidad: 1, precio_unitario: 0, subtotal: 0 },
  ])

  const addItem = () => {
    setItems([...items, { id: Date.now().toString(), descripcion: "", cantidad: 1, precio_unitario: 0, subtotal: 0 }])
  }

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter((item) => item.id !== id))
    }
  }

  const updateItem = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          const updated = { ...item, [field]: value }
          if (field === "cantidad" || field === "precio_unitario") {
            updated.subtotal = Number(updated.cantidad) * Number(updated.precio_unitario)
          }
          return updated
        }
        return item
      }),
    )
  }

  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0)
  const iva = subtotal * 0.16
  const total = subtotal + iva

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!clienteId) {
      alert("Por favor selecciona un cliente")
      return
    }

    if (items.some((item) => !item.descripcion || item.cantidad <= 0 || item.precio_unitario <= 0)) {
      alert("Por favor completa todos los items correctamente")
      return
    }

    setLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("No autenticado")

      // Crear factura
      const { data: factura, error: facturaError } = await supabase
        .from("facturas")
        .insert({
          user_id: user.id,
          cliente_id: clienteId,
          numero_factura: numeroFactura,
          fecha_emision: fechaEmision,
          fecha_vencimiento: fechaVencimiento || null,
          subtotal,
          iva,
          total,
          estado: "pendiente",
          notas: notas || null,
        })
        .select()
        .single()

      if (facturaError) throw facturaError

      // Crear items de factura
      const itemsToInsert = items.map((item) => ({
        factura_id: factura.id,
        descripcion: item.descripcion,
        cantidad: item.cantidad,
        precio_unitario: item.precio_unitario,
        subtotal: item.subtotal,
      }))

      const { error: itemsError } = await supabase.from("factura_items").insert(itemsToInsert)

      if (itemsError) throw itemsError

      // Crear notificación
      await supabase.from("notificaciones").insert({
        user_id: user.id,
        titulo: "Factura creada",
        mensaje: `Se creó la factura ${numeroFactura} por $${total.toFixed(2)} MXN`,
        tipo: "success",
        url: "/dashboard/facturas",
      })

      router.push("/dashboard/facturas")
      router.refresh()
    } catch (error) {
      console.error("Error al crear factura:", error)
      alert("Error al crear la factura. Por favor intenta de nuevo.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cliente">Cliente *</Label>
              <Select value={clienteId} onValueChange={setClienteId} required>
                <SelectTrigger id="cliente">
                  <SelectValue placeholder="Selecciona un cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clientes.map((cliente) => (
                    <SelectItem key={cliente.id} value={cliente.id}>
                      {cliente.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="numero">Número de Factura *</Label>
              <Input id="numero" value={numeroFactura} onChange={(e) => setNumeroFactura(e.target.value)} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="emision">Fecha de Emisión *</Label>
              <Input
                id="emision"
                type="date"
                value={fechaEmision}
                onChange={(e) => setFechaEmision(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vencimiento">Fecha de Vencimiento</Label>
              <Input
                id="vencimiento"
                type="date"
                value={fechaVencimiento}
                onChange={(e) => setFechaVencimiento(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Items de Factura</h3>
            <Button type="button" onClick={addItem} size="sm" variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Agregar Item
            </Button>
          </div>

          <div className="space-y-3">
            {items.map((item, index) => (
              <div key={item.id} className="grid grid-cols-12 gap-3 items-end">
                <div className="col-span-12 md:col-span-5 space-y-2">
                  <Label htmlFor={`desc-${item.id}`}>Descripción</Label>
                  <Input
                    id={`desc-${item.id}`}
                    value={item.descripcion}
                    onChange={(e) => updateItem(item.id, "descripcion", e.target.value)}
                    placeholder="Descripción del producto/servicio"
                    required
                  />
                </div>

                <div className="col-span-4 md:col-span-2 space-y-2">
                  <Label htmlFor={`cant-${item.id}`}>Cantidad</Label>
                  <Input
                    id={`cant-${item.id}`}
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={item.cantidad}
                    onChange={(e) => updateItem(item.id, "cantidad", Number.parseFloat(e.target.value) || 0)}
                    required
                  />
                </div>

                <div className="col-span-4 md:col-span-2 space-y-2">
                  <Label htmlFor={`precio-${item.id}`}>Precio Unit.</Label>
                  <Input
                    id={`precio-${item.id}`}
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.precio_unitario}
                    onChange={(e) => updateItem(item.id, "precio_unitario", Number.parseFloat(e.target.value) || 0)}
                    required
                  />
                </div>

                <div className="col-span-3 md:col-span-2 space-y-2">
                  <Label>Subtotal</Label>
                  <div className="h-10 flex items-center px-3 bg-muted rounded-md text-sm font-medium">
                    ${item.subtotal.toFixed(2)}
                  </div>
                </div>

                <div className="col-span-1 md:col-span-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeItem(item.id)}
                    disabled={items.length === 1}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal:</span>
              <span className="font-medium">${subtotal.toFixed(2)} MXN</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">IVA (16%):</span>
              <span className="font-medium">${iva.toFixed(2)} MXN</span>
            </div>
            <div className="flex justify-between text-lg font-bold">
              <span>Total:</span>
              <span className="text-emerald-600">${total.toFixed(2)} MXN</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-2">
          <Label htmlFor="notas">Notas Adicionales</Label>
          <Textarea
            id="notas"
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            placeholder="Términos y condiciones, información de pago, etc."
            rows={4}
          />
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button type="submit" disabled={loading} className="bg-emerald-600 hover:bg-emerald-700">
          <Save className="h-4 w-4 mr-2" />
          {loading ? "Guardando..." : "Crear Factura"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
