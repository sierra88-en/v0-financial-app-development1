-- Tabla de categorías del blog
CREATE TABLE IF NOT EXISTS public.blog_categorias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  descripcion TEXT,
  color TEXT DEFAULT '#10b981',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de artículos del blog
CREATE TABLE IF NOT EXISTS public.blog_articulos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  categoria_id UUID REFERENCES public.blog_categorias(id) ON DELETE SET NULL,
  titulo TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  resumen TEXT,
  contenido TEXT NOT NULL,
  imagen_portada TEXT,
  video_url TEXT,
  publicado BOOLEAN DEFAULT false,
  vistas INTEGER DEFAULT 0,
  meta_titulo TEXT,
  meta_descripcion TEXT,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  fecha_publicacion TIMESTAMPTZ
);

-- Habilitar Row Level Security
ALTER TABLE public.blog_categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_articulos ENABLE ROW LEVEL SECURITY;

-- Políticas para categorías del blog (públicas para lectura)
CREATE POLICY "Anyone can view blog categories" ON public.blog_categorias FOR SELECT USING (true);
CREATE POLICY "Authenticated users can manage blog categories" ON public.blog_categorias FOR ALL USING (auth.role() = 'authenticated');

-- Políticas para artículos del blog
CREATE POLICY "Anyone can view published articles" ON public.blog_articulos FOR SELECT USING (publicado = true);
CREATE POLICY "Users can view own articles" ON public.blog_articulos FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own articles" ON public.blog_articulos FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own articles" ON public.blog_articulos FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own articles" ON public.blog_articulos FOR DELETE USING (auth.uid() = user_id);

-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_blog_articulos_slug ON public.blog_articulos(slug);
CREATE INDEX IF NOT EXISTS idx_blog_articulos_publicado ON public.blog_articulos(publicado);
CREATE INDEX IF NOT EXISTS idx_blog_articulos_categoria ON public.blog_articulos(categoria_id);
CREATE INDEX IF NOT EXISTS idx_blog_articulos_fecha ON public.blog_articulos(fecha_publicacion);
CREATE INDEX IF NOT EXISTS idx_blog_categorias_slug ON public.blog_categorias(slug);

-- Función para actualizar el campo updated_at
CREATE OR REPLACE FUNCTION update_blog_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para actualizar updated_at automáticamente
CREATE TRIGGER update_blog_articulos_updated_at
  BEFORE UPDATE ON public.blog_articulos
  FOR EACH ROW
  EXECUTE FUNCTION update_blog_updated_at();
