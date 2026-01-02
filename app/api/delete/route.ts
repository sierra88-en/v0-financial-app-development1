import { del } from "@vercel/blob"
import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export const dynamic = "force-dynamic"

export async function DELETE(request: Request) {
  try {
    // Verificar autenticación
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const url = searchParams.get("url")

    if (!url) {
      return NextResponse.json({ error: "No se proporcionó URL" }, { status: 400 })
    }

    // Eliminar de Vercel Blob
    await del(url)

    console.log("[v0] File deleted from Blob:", url)

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("[v0] Error deleting file:", error)
    return NextResponse.json({ error: error.message || "Error al eliminar archivo" }, { status: 500 })
  }
}
