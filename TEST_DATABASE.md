# 🧪 Prueba de Conexión a la Base de Datos

## ✅ Configuración Completada

Tu aplicación ya está configurada y conectada a Supabase:

- **Project ID**: `tkngeaixbtzokfxnhelr`
- **URL**: https://tkngeaixbtzokfxnhelr.supabase.co
- **Región**: us-east-1
- **Base de datos**: ✅ Creada con 45+ tablas
- **Datos iniciales**: ✅ Poblados exitosamente

## 🚀 Cómo Probar la Conexión

### Opción 1: Página de Prueba (Recomendado)

1. **Abre tu navegador** en: http://localhost:3000/test-db

2. **Deberías ver**:
   - ✅ Un mensaje de "Conexión Exitosa"
   - 📊 Estadísticas (categorías, productos, plantas)
   - 📂 Lista de categorías principales
   - 🏗️ Tabla de productos de acero
   - 🏭 Plantas de producción de Adelca

### Opción 2: Página Principal

1. Abre: http://localhost:3000

2. La página principal también debería cargar correctamente

## 📊 Datos que Deberías Ver

### Categorías Principales (6)
- Barras y Varillas
- Perfiles
- Alambrón
- Mallas Electrosoldadas
- Planchas y Láminas
- Accesorios

### Productos de Ejemplo (6)
- BAR-8MM-6M: Barra Corrugada 8mm x 6m - $4.50
- BAR-10MM-6M: Barra Corrugada 10mm x 6m - $7.00
- BAR-12MM-12M: Barra Corrugada 12mm x 12m - $20.00
- BAR-16MM-12M: Barra Corrugada 16mm x 12m - $35.50
- BAR-LIS-8MM: Barra Lisa 8mm x 6m - $4.20
- BAR-LIS-10MM: Barra Lisa 10mm x 6m - $6.50

### Plantas de Producción (2)
- Planta Alóag (Código: ALO) - Mejía, Pichincha
- Planta Milagro (Código: MIL) - Milagro, Guayas

## 🔍 Verificar en la Consola del Navegador

Abre las **DevTools** (F12) y ve a la pestaña **Console**. No deberías ver errores de conexión.

## 🐛 Solución de Problemas

### Error: "Failed to fetch"
- Verifica que el servidor esté corriendo: `npm run dev`
- Asegúrate de que el archivo `.env.local` existe

### Error: "Invalid API key"
- Verifica que la `NEXT_PUBLIC_SUPABASE_ANON_KEY` sea correcta
- Obtenla de: https://app.supabase.com/project/tkngeaixbtzokfxnhelr/settings/api

### No se muestran datos
- Verifica que ejecutaste los scripts SQL correctamente
- Ve a: https://app.supabase.com/project/tkngeaixbtzokfxnhelr/editor
- Ejecuta: `SELECT * FROM categorias LIMIT 5;`

### Puerto 3000 en uso
- Cambia el puerto: `npm run dev -- -p 3001`
- Accede a: http://localhost:3001/test-db

## 📝 Consultas SQL de Prueba

Puedes ejecutar estas consultas en el SQL Editor de Supabase para verificar los datos:

```sql
-- Ver todas las categorías principales
SELECT id, nombre, slug FROM categorias WHERE parent_id IS NULL;

-- Ver productos con sus categorías
SELECT 
  p.codigo_producto,
  p.nombre,
  p.precio_base,
  c.nombre as categoria
FROM productos p
JOIN categorias c ON p.categoria_id = c.id
ORDER BY p.nombre;

-- Ver inventario por planta
SELECT 
  prod.nombre as producto,
  plant.nombre as planta,
  inv.cantidad_disponible,
  inv.unidad
FROM inventarios inv
JOIN productos prod ON inv.producto_id = prod.id
JOIN plantas_produccion plant ON inv.planta_id = plant.id;

-- Ver todas las tablas creadas
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

## 🎯 Próximos Pasos

Una vez verificada la conexión:

1. ✅ Generar types de TypeScript desde Supabase
2. ✅ Crear componentes de UI para mostrar productos
3. ✅ Implementar catálogo de productos
4. ✅ Implementar carrito de compras
5. ✅ Sistema de autenticación
6. ✅ Proceso de checkout

## 📚 Recursos

- [Documentación de Supabase](https://supabase.com/docs)
- [Supabase JS Client](https://supabase.com/docs/reference/javascript/introduction)
- [Next.js App Router](https://nextjs.org/docs/app)
- [Dashboard de tu proyecto](https://app.supabase.com/project/tkngeaixbtzokfxnhelr)

---

**Estado**: ✅ Base de datos lista para desarrollo  
**Última actualización**: ${new Date().toLocaleDateString()}



