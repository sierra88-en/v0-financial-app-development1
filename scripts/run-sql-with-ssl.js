import { createClient } from "@supabase/supabase-js"

/**
 * Este script ejecuta comandos SQL usando el cliente de Supabase
 * que maneja automáticamente SSL y autenticación.
 *
 * Uso: Importa y ejecuta SQL a través de este helper en lugar de
 * conexiones directas a PostgreSQL.
 */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error("Faltan variables de entorno de Supabase")
}

// Cliente de Supabase con rol de servicio para operaciones admin
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

/**
 * Ejecuta una consulta SQL usando Supabase RPC
 * @param {string} sql - La consulta SQL a ejecutar
 */
export async function executeSql(sql) {
  try {
    console.log("[v0] Ejecutando SQL a través de Supabase...")

    // Usar el endpoint RPC de Supabase para ejecutar SQL
    const { data, error } = await supabase.rpc("exec_sql", { sql_query: sql })

    if (error) {
      console.error("[v0] Error ejecutando SQL:", error)
      throw error
    }

    console.log("[v0] SQL ejecutado exitosamente")
    return data
  } catch (error) {
    console.error("[v0] Error en executeSql:", error)
    throw error
  }
}

/**
 * Ejecuta un archivo SQL
 * @param {string} sqlContent - El contenido del archivo SQL
 */
export async function executeFile(sqlContent) {
  // Dividir en declaraciones individuales (separadas por ;)
  const statements = sqlContent
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith("--"))

  console.log(`[v0] Ejecutando ${statements.length} declaraciones SQL...`)

  for (let i = 0; i < statements.length; i++) {
    const statement = statements[i]
    console.log(`[v0] Ejecutando declaración ${i + 1}/${statements.length}`)

    try {
      await executeSql(statement + ";")
    } catch (error) {
      console.error(`[v0] Error en declaración ${i + 1}:`, error)
      // Continuar con las siguientes declaraciones
    }
  }

  console.log("[v0] Archivo ejecutado completamente")
}

export default supabase
