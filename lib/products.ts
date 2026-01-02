export const PLANS = {
  BASICO: {
    id: "basico",
    nombre: "Básico",
    precio: 0,
    priceId: null, // Plan gratuito, no necesita Stripe
    periodo: "Gratis para siempre",
    descripcion: "Perfecto para comenzar",
    caracteristicas: [
      "Hasta 50 transacciones/mes",
      "1 empresa",
      "Reportes básicos",
      "Soporte por email",
      "Con publicidad",
    ],
  },
  PREMIUM: {
    id: "premium",
    nombre: "Premium",
    precio: 199,
    priceId: process.env.STRIPE_PRICE_ID_PREMIUM || "price_premium", // Reemplazar con tu Price ID real
    periodo: "por mes",
    descripcion: "Para negocios en crecimiento",
    caracteristicas: [
      "Transacciones ilimitadas",
      "Hasta 3 empresas",
      "Reportes avanzados",
      "Sin publicidad",
      "Soporte prioritario",
      "Exportación avanzada",
      "Recordatorios automáticos",
    ],
  },
  EMPRESARIAL: {
    id: "empresarial",
    nombre: "Empresarial",
    precio: 499,
    priceId: process.env.STRIPE_PRICE_ID_EMPRESARIAL || "price_empresarial", // Reemplazar con tu Price ID real
    periodo: "por mes",
    descripcion: "Para empresas establecidas",
    caracteristicas: [
      "Todo lo de Premium",
      "Empresas ilimitadas",
      "API de integración",
      "Usuarios múltiples",
      "Soporte 24/7",
      "Asesoría personalizada",
      "Marca blanca",
    ],
  },
} as const

export type PlanId = keyof typeof PLANS
