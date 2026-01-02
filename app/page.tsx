import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { TrendingUp, BarChart3, Zap, Users } from "lucide-react"

export default async function HomePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Si el usuario ya está autenticado, redirigir al dashboard
  if (user) {
    redirect("/dashboard")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50">
      {/* Header */}
      <header className="border-b border-emerald-100 bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600">
              <span className="text-lg font-bold text-white">E</span>
            </div>
            <span className="text-xl font-bold text-emerald-600">EvaFinanzas</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/blog" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Blog
            </Link>
            <Link href="/comunidad" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Comunidad
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <Button asChild variant="ghost">
              <Link href="/auth/login">Iniciar Sesión</Link>
            </Button>
            <Button asChild className="bg-emerald-600 hover:bg-emerald-700">
              <Link href="/auth/registro">Comenzar Gratis</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="mb-6 text-balance text-5xl font-bold leading-tight text-foreground lg:text-6xl">
          Gestión Financiera
          <br />
          <span className="text-emerald-600">Inteligente y Simple</span>
        </h1>
        <p className="mx-auto mb-8 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
          Controla tus ingresos, gastos y facturas en un solo lugar. EvaFinanzas te ayuda a tomar mejores decisiones
          financieras para tu negocio.
        </p>
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button asChild size="lg" className="bg-emerald-600 px-8 text-lg hover:bg-emerald-700">
            <Link href="/auth/registro">Comenzar Ahora</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="bg-transparent px-8 text-lg">
            <Link href="#features">Ver Características</Link>
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 py-20">
        <h2 className="mb-12 text-balance text-center text-3xl font-bold text-foreground">
          Todo lo que necesitas para gestionar tus finanzas
        </h2>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-emerald-100 bg-white p-6 shadow-sm">
            <div className="mb-4 inline-flex rounded-lg bg-emerald-100 p-3">
              <TrendingUp className="h-6 w-6 text-emerald-600" />
            </div>
            <h3 className="mb-2 text-xl font-semibold">Control de Ingresos</h3>
            <p className="text-pretty text-muted-foreground">
              Registra y categoriza todos tus ingresos de forma simple y rápida.
            </p>
          </div>
          <div className="rounded-xl border border-blue-100 bg-white p-6 shadow-sm">
            <div className="mb-4 inline-flex rounded-lg bg-blue-100 p-3">
              <BarChart3 className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="mb-2 text-xl font-semibold">Reportes Detallados</h3>
            <p className="text-pretty text-muted-foreground">
              Visualiza tus finanzas con gráficas y reportes en tiempo real.
            </p>
          </div>
          <div className="rounded-xl border border-purple-100 bg-white p-6 shadow-sm">
            <div className="mb-4 inline-flex rounded-lg bg-purple-100 p-3">
              <Users className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="mb-2 text-xl font-semibold">Comunidad Activa</h3>
            <p className="text-pretty text-muted-foreground">
              Comparte experiencias y aprende de otros emprendedores como tú.
            </p>
          </div>
          <div className="rounded-xl border border-orange-100 bg-white p-6 shadow-sm">
            <div className="mb-4 inline-flex rounded-lg bg-orange-100 p-3">
              <Zap className="h-6 w-6 text-orange-600" />
            </div>
            <h3 className="mb-2 text-xl font-semibold">Fácil de Usar</h3>
            <p className="text-pretty text-muted-foreground">
              Interfaz intuitiva diseñada para que cualquiera pueda usarla.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-blue-600 p-12 text-center text-white shadow-xl">
          <h2 className="mb-4 text-balance text-3xl font-bold">¿Listo para tomar control de tus finanzas?</h2>
          <p className="mb-8 text-pretty text-lg text-emerald-50">
            Únete a miles de emprendedores que ya confían en EvaFinanzas
          </p>
          <Button asChild size="lg" className="bg-white px-8 text-lg text-emerald-600 hover:bg-emerald-50">
            <Link href="/auth/registro">Crear Cuenta Gratis</Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-emerald-100 bg-white py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>&copy; 2025 EvaFinanzas. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  )
}
