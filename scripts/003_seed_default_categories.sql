-- Función para crear categorías por defecto para nuevos usuarios
CREATE OR REPLACE FUNCTION public.create_default_categories()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Categorías de ingresos por defecto
  INSERT INTO public.categorias (user_id, nombre, tipo, color, icono) VALUES
    (new.id, 'Ventas', 'ingreso', '#10b981', 'trending-up'),
    (new.id, 'Servicios', 'ingreso', '#3b82f6', 'briefcase'),
    (new.id, 'Otros Ingresos', 'ingreso', '#8b5cf6', 'plus-circle');
  
  -- Categorías de gastos por defecto
  INSERT INTO public.categorias (user_id, nombre, tipo, color, icono) VALUES
    (new.id, 'Renta', 'gasto', '#ef4444', 'home'),
    (new.id, 'Servicios', 'gasto', '#f59e0b', 'zap'),
    (new.id, 'Nómina', 'gasto', '#ec4899', 'users'),
    (new.id, 'Marketing', 'gasto', '#06b6d4', 'megaphone'),
    (new.id, 'Suministros', 'gasto', '#84cc16', 'package'),
    (new.id, 'Otros Gastos', 'gasto', '#6b7280', 'minus-circle');
  
  RETURN new;
END;
$$;

-- Trigger para crear categorías por defecto
DROP TRIGGER IF EXISTS on_profile_created ON public.profiles;

CREATE TRIGGER on_profile_created
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.create_default_categories();
