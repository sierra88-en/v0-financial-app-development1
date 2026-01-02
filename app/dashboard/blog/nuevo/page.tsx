import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ArticleForm } from "@/components/blog/article-form"

export default async function NuevoArticuloPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: categorias } = await supabase.from("blog_categorias").select("*").order("nombre")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Nuevo Artículo</h1>
        <p className="text-muted-foreground">Crea un nuevo artículo para tu blog</p>
      </div>

      <ArticleForm categorias={categorias || []} />
    </div>
  )
}
