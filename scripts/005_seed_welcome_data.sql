-- Función para crear plan básico y notificación de bienvenida para nuevos usuarios
CREATE OR REPLACE FUNCTION public.handle_new_user_welcome()
RETURNS TRIGGER AS $$
BEGIN
  -- Crear plan básico gratuito
  INSERT INTO public.subscription_plans (user_id, plan_type, is_active)
  VALUES (NEW.id, 'basico', true);
  
  -- Crear notificación de bienvenida
  INSERT INTO public.notificaciones (user_id, titulo, mensaje, tipo)
  VALUES (
    NEW.id,
    '¡Bienvenido a EvaFinanzas!',
    'Comienza a gestionar tus finanzas de manera profesional. Registra tus primeros ingresos y gastos para ver estadísticas en tiempo real.',
    'success'
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para ejecutar la función después de crear el perfil
DROP TRIGGER IF EXISTS on_profile_created_welcome ON public.profiles;
CREATE TRIGGER on_profile_created_welcome
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_welcome();
