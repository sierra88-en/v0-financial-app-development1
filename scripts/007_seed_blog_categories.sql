-- Insertar categorías predeterminadas del blog
INSERT INTO public.blog_categorias (nombre, slug, descripcion, color) VALUES
  ('Finanzas Personales', 'finanzas-personales', 'Tips y consejos para manejar tus finanzas personales', '#10b981'),
  ('Impuestos', 'impuestos', 'Guías sobre declaraciones, deducciones y obligaciones fiscales', '#3b82f6'),
  ('Contabilidad', 'contabilidad', 'Conceptos y mejores prácticas de contabilidad para negocios', '#8b5cf6'),
  ('Emprendimiento', 'emprendimiento', 'Consejos para emprendedores y pequeños negocios', '#f59e0b'),
  ('Ahorro e Inversión', 'ahorro-inversion', 'Estrategias para ahorrar e invertir tu dinero', '#06b6d4'),
  ('Noticias Financieras', 'noticias', 'Últimas noticias del mundo financiero en México', '#ef4444')
ON CONFLICT (slug) DO NOTHING;

-- Insertar artículos de ejemplo
INSERT INTO public.blog_articulos (
  user_id,
  categoria_id,
  titulo,
  slug,
  resumen,
  contenido,
  imagen_portada,
  publicado,
  meta_titulo,
  meta_descripcion,
  tags,
  fecha_publicacion
) VALUES (
  (SELECT id FROM auth.users LIMIT 1),
  (SELECT id FROM public.blog_categorias WHERE slug = 'finanzas-personales' LIMIT 1),
  '5 Tips para Mejorar tus Finanzas Personales en 2025',
  '5-tips-finanzas-personales-2025',
  'Descubre las mejores estrategias para tomar control de tu dinero y alcanzar tus metas financieras este año.',
  E'# 5 Tips para Mejorar tus Finanzas Personales en 2025\n\nManejar bien tu dinero no tiene que ser complicado. Aquí te compartimos 5 estrategias probadas que te ayudarán a mejorar tu situación financiera:\n\n## 1. Crea un Presupuesto Realista\n\nEl primer paso es saber exactamente cuánto ganas y cuánto gastas. Usa EvaFinanzas para registrar todos tus ingresos y gastos. Esto te dará una visión clara de tu situación financiera.\n\n## 2. Establece un Fondo de Emergencia\n\nAhorra al menos 3-6 meses de gastos. Este colchón financiero te protegerá de imprevistos y te dará tranquilidad.\n\n## 3. Elimina Deudas de Alto Interés\n\nPrioriza pagar tarjetas de crédito y préstamos con tasas altas. El método bola de nieve funciona: paga primero la deuda más pequeña mientras pagas el mínimo en las demás.\n\n## 4. Automatiza tus Ahorros\n\nConfigura transferencias automáticas a tu cuenta de ahorros cada que recibes tu sueldo. Si no lo ves, no lo gastas.\n\n## 5. Invierte en tu Educación Financiera\n\nLee libros, toma cursos y mantente informado. El conocimiento es la mejor inversión que puedes hacer.\n\n---\n\n¿Listo para tomar control de tus finanzas? Empieza hoy mismo con EvaFinanzas.',
  '/placeholder.svg?height=400&width=800',
  true,
  '5 Tips para Mejorar tus Finanzas Personales | EvaFinanzas',
  'Descubre estrategias probadas para mejorar tu situación financiera en 2025. Tips prácticos de ahorro, inversión y control de gastos.',
  ARRAY['finanzas', 'ahorro', 'presupuesto', 'tips'],
  NOW()
),
(
  (SELECT id FROM auth.users LIMIT 1),
  (SELECT id FROM public.blog_categorias WHERE slug = 'impuestos' LIMIT 1),
  'Guía Completa: Declaración de Impuestos 2025 en México',
  'guia-declaracion-impuestos-2025-mexico',
  'Todo lo que necesitas saber para presentar tu declaración anual sin complicaciones.',
  E'# Guía Completa: Declaración de Impuestos 2025 en México\n\nLa temporada de declaración anual está aquí. Esta guía te ayudará a cumplir con tus obligaciones fiscales sin estrés.\n\n## ¿Quién debe declarar?\n\nDebes presentar declaración anual si:\n- Obtuviste ingresos mayores a $400,000 pesos\n- Trabajaste para dos o más patrones\n- Eres trabajador independiente o tienes negocio propio\n- Obtuviste ingresos por rentas\n\n## Documentos que necesitas\n\n- RFC y contraseña del SAT\n- Constancia de percepciones y retenciones\n- Comprobantes de deducciones personales\n- Estados de cuenta bancarios\n- Facturas de gastos médicos, colegiaturas, etc.\n\n## Deducciones Personales\n\nPuedes deducir:\n- Gastos médicos y dentales\n- Colegiaturas\n- Intereses de crédito hipotecario\n- Aportaciones voluntarias al retiro\n- Seguros de gastos médicos\n\n## Fechas Importantes\n\n- Inicio: 1 de abril 2025\n- Fecha límite: 30 de abril 2025\n\n## Tips para una Declaración Exitosa\n\n1. No esperes al último día\n2. Ten todos tus documentos organizados\n3. Usa EvaFinanzas para tener tu información financiera lista\n4. Considera contratar un contador si tienes dudas\n\n---\n\n¿Necesitas ayuda para organizar tus finanzas? EvaFinanzas te ayuda a mantener todo en orden.',
  '/placeholder.svg?height=400&width=800',
  true,
  'Guía Declaración de Impuestos 2025 México | EvaFinanzas',
  'Guía completa para presentar tu declaración anual 2025. Requisitos, deducciones, fechas y tips para cumplir con el SAT.',
  ARRAY['impuestos', 'SAT', 'declaración anual', 'México'],
  NOW()
);
