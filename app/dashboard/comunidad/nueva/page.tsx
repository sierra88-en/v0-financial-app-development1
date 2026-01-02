import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { CommunityPostForm } from "@/components/comunidad/post-form"

export default async function NuevaPublicacionPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const { data: categorias } = await supabase.from("blog_categorias").select("*").order("nombre")

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Nueva Publicación</h1>
        <p className="text-muted-foreground">Comparte tu experiencia con la comunidad de EvaFinanzas</p>
      </div>

      <CommunityPostForm categorias={categorias || []} />
    </div>
  )
}
