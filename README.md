# EvaFinanzas - Plataforma de Gestión Financiera

Una aplicación completa de gestión financiera y contabilidad para pequeñas empresas y emprendedores en México.

## Características Principales

### 🔐 Autenticación y Seguridad
- Sistema de autenticación completo con Supabase
- Row Level Security (RLS) para protección de datos
- Middleware de sesión automático
- Páginas de login, registro y verificación de email

### 💰 Gestión de Transacciones
- Registro de ingresos y gastos
- Categorización con colores personalizados
- Filtros por tipo y fecha
- Métodos de pago múltiples
- Edición y eliminación de transacciones

### 📊 Dashboard Interactivo
- Resumen financiero en tiempo real
- Tarjetas de estadísticas (balance, ingresos, gastos, facturas)
- Transacciones recientes
- Acciones rápidas
- Navegación lateral intuitiva

### 🧾 Sistema de Facturación
- Gestión completa de clientes
- Creación y seguimiento de facturas con items dinámicos
- Estados: pendiente, pagada, vencida, cancelada
- Historial de facturación por cliente
- Cálculo automático de totales e IVA

### 📈 Reportes y Gráficas
- Gráficas de ingresos vs gastos (barras)
- Tendencia de balance (línea)
- Distribución por categorías (pastel)
- Análisis de últimos 6 meses
- Top categorías de ingresos y gastos

### 📝 Blog y Contenido
- Blog oficial con artículos sobre finanzas
- Sistema de categorías y etiquetas
- SEO optimizado para Google
- Contador de vistas automático
- Artículos relacionados

### 👥 Comunidad
- Publicaciones de usuarios
- Sistema de comentarios en tiempo real
- Likes y reacciones
- Feed comunitario público
- Moderación de contenido
- Notificaciones de interacciones

### 💎 Sistema de Monetización
- Espacios publicitarios estratégicos
- Planes Premium (Básico, Premium, Empresarial)
- Tarjetas de upgrade en dashboard
- Banners en múltiples ubicaciones
- Sistema preparado para Google AdSense
- Integración de pagos con Stripe/MercadoPago

## Tecnologías Utilizadas

- **Framework**: Next.js 15 (App Router)
- **Base de Datos**: Supabase (PostgreSQL)
- **Autenticación**: Supabase Auth
- **UI Components**: shadcn/ui
- **Estilos**: Tailwind CSS v4
- **Gráficas**: Recharts
- **Tipografía**: Geist Sans & Geist Mono

## Estructura de la Base de Datos

### Tablas Principales
- `profiles` - Perfiles de usuario
- `categorias` - Categorías de transacciones
- `transacciones` - Ingresos y gastos
- `clientes` - Cartera de clientes
- `facturas` - Facturas emitidas
- `factura_items` - Items de cada factura
- `suscripciones` - Planes de usuario
- `notificaciones` - Sistema de notificaciones
- `blog_categorias` - Categorías del blog
- `blog_articulos` - Artículos oficiales
- `publicaciones_usuarios` - Posts de la comunidad
- `comentarios` - Comentarios en publicaciones
- `likes` - Sistema de likes

### Seguridad
- Row Level Security (RLS) habilitado en todas las tablas
- Políticas de acceso por usuario
- Triggers automáticos para perfiles y categorías por defecto
- Moderación de contenido comunitario

## Instalación y Configuración

### Requisitos Previos
- Node.js 18+
- Cuenta de Supabase
- Variables de entorno configuradas

### Variables de Entorno Necesarias
\`\`\`env
NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000
\`\`\`

### Instalación

1. Instalar dependencias:
\`\`\`bash
npm install
\`\`\`

2. Ejecutar scripts SQL en Supabase (en orden):
   - `scripts/001_create_tables.sql`
   - `scripts/002_create_profile_trigger.sql`
   - `scripts/003_seed_default_categories.sql`
   - `scripts/004_add_subscriptions_notifications.sql`
   - `scripts/005_seed_welcome_data.sql`
   - `scripts/006_create_blog_tables.sql`
   - `scripts/007_seed_blog_categories.sql`
   - `scripts/008_create_community_features.sql`

3. Iniciar servidor de desarrollo:
\`\`\`bash
npm run dev
\`\`\`

## Despliegue

### Opción 1: Vercel (Recomendado)

1. **Publicar desde v0**:
   - Haz clic en el botón "Publish" en v0
   - Se desplegará automáticamente en Vercel

2. **Conectar dominio**:
   - En Vercel: Settings → Domains
   - Agrega `evafinanzas.com` y `www.evafinanzas.com`
   - Copia los registros DNS que Vercel te proporciona

3. **Configurar DNS en Hostinger**:
   - Ve a tu panel de Hostinger
   - Dominios → evafinanzas.com → DNS
   - Agrega los registros A o cambia los nameservers
   - Espera 24-48 horas para propagación

### Opción 2: Hostinger

1. Construir la aplicación:
\`\`\`bash
npm run build
\`\`\`

2. Subir archivos al servidor vía FTP/SFTP

3. Configurar variables de entorno en el panel de Hostinger

4. Configurar Node.js en el hosting (versión 18+)

5. Apuntar el dominio al directorio de la aplicación

## Monetización

### 1. Google AdSense

**Configuración**:
1. Regístrate en [Google AdSense](https://www.google.com/adsense)
2. Espera aprobación (1-2 semanas)
3. Obtén tu código de AdSense
4. Reemplaza los placeholders en los componentes de anuncios

**Ubicaciones de anuncios**:
- Banner superior en dashboard (728x90)
- Banner lateral en sidebar (160x600)
- Banners en reportes (300x250)

**Ingresos estimados**:
- $1-5 USD por cada 1,000 visitas
- Finanzas paga más que otros nichos
- Ejemplo: 10,000 visitas/mes = $10-50 USD

### 2. Suscripciones Premium

**Planes disponibles**:
- **Básico**: Gratis (con publicidad)
- **Pro**: $199 MXN/mes (sin anuncios, reportes avanzados)
- **Empresarial**: $499 MXN/mes (todo incluido, API, usuarios múltiples)

**Integración de pagos**:

**Stripe** (Recomendado):
1. Crea cuenta en [stripe.com](https://stripe.com)
2. Verifica identidad (INE, RFC, cuenta bancaria)
3. Obtén tus API keys
4. Agrega las keys como variables de entorno
5. Stripe deposita a tu banco cada 7 días
6. Comisión: 3.6% + $3 MXN por transacción

**MercadoPago** (México):
1. Crea cuenta en [mercadopago.com.mx](https://mercadopago.com.mx)
2. Obtén tus credenciales
3. Acepta OXXO, SPEI, tarjetas
4. Comisión: 4.99% + IVA

### 3. Estrategia de Crecimiento

**Generar tráfico**:
- Publicar contenido regularmente en el blog
- Optimizar SEO (títulos, meta descripciones)
- Compartir en redes sociales
- Fomentar publicaciones de usuarios en la comunidad
- Crear guías y tutoriales sobre finanzas

**Conversión a Premium**:
- Mostrar valor del plan gratuito primero
- Ofrecer trial de 14 días del plan Pro
- Destacar beneficios sin anuncios
- Crear urgencia con ofertas limitadas

## Próximas Funcionalidades

- [ ] Integración completa de pagos con Stripe
- [ ] Panel de administración para moderar comunidad
- [ ] Exportación de datos a CSV/Excel
- [ ] Recordatorios automáticos de facturas vencidas
- [ ] API para integraciones externas
- [ ] Aplicación móvil
- [ ] Soporte multi-empresa
- [ ] Usuarios múltiples por empresa

## Soporte

Para soporte técnico o consultas comerciales:
- Email: soporte@evafinanzas.com
- Sitio web: https://evafinanzas.com

## Licencia

© 2025 EvaFinanzas. Todos los derechos reservados.
