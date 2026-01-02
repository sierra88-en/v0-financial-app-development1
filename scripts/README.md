# Scripts de Base de Datos

Este proyecto usa Supabase para la base de datos. Los scripts SQL se pueden ejecutar de dos formas:

## Opción 1: Ejecutar directamente desde v0 (Recomendado)

v0 puede ejecutar los scripts SQL automáticamente. Simplemente haz clic en el botón "Run" junto a cada script en la interfaz de v0.

## Opción 2: Ejecutar desde el Dashboard de Supabase

Si prefieres ejecutar los scripts manualmente:

1. Ve al [Dashboard de Supabase](https://supabase.com/dashboard)
2. Selecciona tu proyecto
3. Ve a "SQL Editor"
4. Copia y pega el contenido de cada script en orden:
   - `001_create_tables.sql`
   - `002_create_profile_trigger.sql`
   - `003_seed_default_categories.sql`
   - `004_add_subscriptions_notifications.sql`
   - `005_seed_welcome_data.sql`
   - `006_create_blog_tables.sql`
   - `007_seed_blog_categories.sql`
   - `008_create_community_features.sql`
5. Haz clic en "Run" para cada script

## Solución de Problemas

### Error: "SSL connection is required"

Este error significa que la conexión a PostgreSQL necesita SSL. Soluciones:

1. **Usar Supabase Client** (Recomendado): Los scripts se ejecutan a través del cliente de Supabase que maneja SSL automáticamente
2. **Ejecutar desde Dashboard**: Usa el SQL Editor de Supabase
3. **Verificar variables de entorno**: Asegúrate de que `NEXT_PUBLIC_SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` estén configuradas

### Error: "Tenant or user not found"

Esto indica que las credenciales de Supabase no son válidas o el proyecto fue eliminado. Verifica:

1. El proyecto existe en tu [Dashboard de Supabase](https://supabase.com/dashboard)
2. El proyecto no está pausado (reactívalo si es necesario)
3. Las variables de entorno en v0 coinciden con tu proyecto:
   - Ve a **Connect** en la barra lateral de v0
   - Verifica que Supabase esté conectado
   - Ve a **Vars** y confirma que las URLs y keys sean correctas

## Orden de Ejecución

Los scripts deben ejecutarse en orden numérico:

1. `001_create_tables.sql` - Crea las tablas principales
2. `002_create_profile_trigger.sql` - Crea trigger para perfiles
3. `003_seed_default_categories.sql` - Agrega categorías por defecto
4. `004_add_subscriptions_notifications.sql` - Agrega suscripciones
5. `005_seed_welcome_data.sql` - Agrega datos de bienvenida
6. `006_create_blog_tables.sql` - Crea tablas del blog
7. `007_seed_blog_categories.sql` - Agrega categorías del blog
8. `008_create_community_features.sql` - Agrega características de comunidad
9. `009_add_stripe_webhook_secret_note.sql` - Nota sobre Stripe webhooks
