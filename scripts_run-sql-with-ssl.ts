/* scripts/run-sql-with-ssl.ts */
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL ?? "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY ?? "";

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  // Mantener la configuración que ya estabas usando (si hay opciones SSL específicas, añadirlas aquí)
});

/**
 * Ejecuta una consulta SQL usando Supabase RPC
 * @param sql - La consulta SQL a ejecutar
 * @returns Resultado de la ejecución
 */
export async function executeSql(sql: string): Promise<any> {
  try {
    console.log("[v0] Ejecutando SQL a través de Supabase...");
    // Ajustá el nombre del RPC si tu función Postgres se llama distinto (ej: 'run_sql' / 'pg_exec' / etc.)
    const { data, error } = await supabase.rpc("run_sql", { sql });
    if (error) {
      console.error("[v0] Error al ejecutar SQL:", error);
      throw error;
    }
    return data;
  } catch (error) {
    console.error("[v0] Excepción en executeSql:", error);
    throw error;
  }
}

/**
 * Ejecuta un archivo SQL
 * @param sqlContent - El contenido del archivo SQL
 */
export async function executeFile(sqlContent: string): Promise<void> {
  // Dividir en declaraciones individuales (separadas por ;)
  const statements = sqlContent
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  for (const stmt of statements) {
    try {
      await executeSql(stmt);
    } catch (error) {
      console.error("[v0] Error ejecutando statement:", stmt, error);
      throw error;
    }
  }
}