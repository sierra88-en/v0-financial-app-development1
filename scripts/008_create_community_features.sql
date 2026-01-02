-- Tabla de publicaciones de usuarios (comunidad)
CREATE TABLE IF NOT EXISTS public.publicaciones_usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  categoria_id UUID REFERENCES public.blog_categorias(id) ON DELETE SET NULL,
  titulo TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  contenido TEXT NOT NULL,
  imagen TEXT,
  publicado BOOLEAN DEFAULT true,
  moderado BOOLEAN DEFAULT false,
  aprobado BOOLEAN DEFAULT true,
  vistas INTEGER DEFAULT 0,
  likes INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de comentarios
CREATE TABLE IF NOT EXISTS public.comentarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  publicacion_id UUID REFERENCES public.publicaciones_usuarios(id) ON DELETE CASCADE,
  articulo_id UUID REFERENCES public.blog_articulos(id) ON DELETE CASCADE,
  contenido TEXT NOT NULL,
  parent_id UUID REFERENCES public.comentarios(id) ON DELETE CASCADE,
  likes INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT comentario_target CHECK (
    (publicacion_id IS NOT NULL AND articulo_id IS NULL) OR
    (publicacion_id IS NULL AND articulo_id IS NOT NULL)
  )
);

-- Tabla de likes
CREATE TABLE IF NOT EXISTS public.likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  publicacion_id UUID REFERENCES public.publicaciones_usuarios(id) ON DELETE CASCADE,
  comentario_id UUID REFERENCES public.comentarios(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT like_target CHECK (
    (publicacion_id IS NOT NULL AND comentario_id IS NULL) OR
    (publicacion_id IS NULL AND comentario_id IS NOT NULL)
  ),
  UNIQUE(user_id, publicacion_id),
  UNIQUE(user_id, comentario_id)
);

-- Habilitar Row Level Security
ALTER TABLE public.publicaciones_usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comentarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;

-- Políticas para publicaciones de usuarios
CREATE POLICY "Anyone can view approved user posts" ON public.publicaciones_usuarios 
  FOR SELECT USING (publicado = true AND aprobado = true);
CREATE POLICY "Users can view own posts" ON public.publicaciones_usuarios 
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Authenticated users can create posts" ON public.publicaciones_usuarios 
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own posts" ON public.publicaciones_usuarios 
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own posts" ON public.publicaciones_usuarios 
  FOR DELETE USING (auth.uid() = user_id);

-- Políticas para comentarios
CREATE POLICY "Anyone can view comments" ON public.comentarios FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create comments" ON public.comentarios 
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own comments" ON public.comentarios 
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own comments" ON public.comentarios 
  FOR DELETE USING (auth.uid() = user_id);

-- Políticas para likes
CREATE POLICY "Anyone can view likes" ON public.likes FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create likes" ON public.likes 
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own likes" ON public.likes 
  FOR DELETE USING (auth.uid() = user_id);

-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_publicaciones_usuarios_slug ON public.publicaciones_usuarios(slug);
CREATE INDEX IF NOT EXISTS idx_publicaciones_usuarios_user ON public.publicaciones_usuarios(user_id);
CREATE INDEX IF NOT EXISTS idx_publicaciones_usuarios_aprobado ON public.publicaciones_usuarios(aprobado);
CREATE INDEX IF NOT EXISTS idx_comentarios_publicacion ON public.comentarios(publicacion_id);
CREATE INDEX IF NOT EXISTS idx_comentarios_articulo ON public.comentarios(articulo_id);
CREATE INDEX IF NOT EXISTS idx_comentarios_user ON public.comentarios(user_id);
CREATE INDEX IF NOT EXISTS idx_likes_publicacion ON public.likes(publicacion_id);
CREATE INDEX IF NOT EXISTS idx_likes_comentario ON public.likes(comentario_id);

-- Función para actualizar contador de likes en publicaciones
CREATE OR REPLACE FUNCTION update_publicacion_likes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.publicaciones_usuarios 
    SET likes = likes + 1 
    WHERE id = NEW.publicacion_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.publicaciones_usuarios 
    SET likes = GREATEST(likes - 1, 0)
    WHERE id = OLD.publicacion_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger para actualizar likes automáticamente
CREATE TRIGGER update_publicacion_likes_trigger
  AFTER INSERT OR DELETE ON public.likes
  FOR EACH ROW
  WHEN (
    (TG_OP = 'INSERT' AND NEW.publicacion_id IS NOT NULL) OR
    (TG_OP = 'DELETE' AND OLD.publicacion_id IS NOT NULL)
  )
  EXECUTE FUNCTION update_publicacion_likes();

-- Función para actualizar updated_at
CREATE OR REPLACE FUNCTION update_community_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers para updated_at
CREATE TRIGGER update_publicaciones_usuarios_updated_at
  BEFORE UPDATE ON public.publicaciones_usuarios
  FOR EACH ROW
  EXECUTE FUNCTION update_community_updated_at();

CREATE TRIGGER update_comentarios_updated_at
  BEFORE UPDATE ON public.comentarios
  FOR EACH ROW
  EXECUTE FUNCTION update_community_updated_at();
