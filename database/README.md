# Migración de Base de Datos - E-commerce Adelca

Este directorio contiene las migraciones SQL para crear el esquema completo de la base de datos del e-commerce de ADELCA.

## 📋 Contenido

- `001_create_adelca_schema.sql` - Migración principal que crea todas las tablas, tipos y relaciones

## 🚀 Cómo Ejecutar la Migración

### Opción 1: Usando el SQL Editor de Supabase (Recomendado)

1. Ve a tu proyecto en [app.supabase.com](https://app.supabase.com)
2. Navega a **SQL Editor** en el menú lateral
3. Haz clic en **New Query**
4. Copia todo el contenido del archivo `001_create_adelca_schema.sql`
5. Pégalo en el editor
6. Haz clic en **Run** (o presiona `Ctrl+Enter`)
7. Espera a que se complete la ejecución (puede tomar 1-2 minutos)

### Opción 2: Usando Supabase CLI

Si tienes Supabase CLI instalado:

```bash
# Asegúrate de estar en el directorio del proyecto
cd my-ecommerce

# Ejecutar la migración
supabase db push --include-all

# O ejecutar el archivo SQL directamente
supabase db execute --file database/migrations/001_create_adelca_schema.sql
```

### Opción 3: Usando el MCP de Supabase desde Cursor

Si tienes el MCP configurado correctamente (sin errores de región):

1. Abre el chat de Cursor
2. Ejecuta: "Lee el archivo database/migrations/001_create_adelca_schema.sql y ejecútalo en Supabase"
3. El MCP ejecutará la migración automáticamente

## 📊 Estructura Creada

La migración crea:

### Tipos ENUM (12)
- `tipo_cliente`, `tipo_direccion`, `estado_pedido`, `metodo_pago`
- `tipo_entrega`, `unidad_medida`, `estado_pago`, `estado_envio`
- `tipo_documento`, `tipo_promocion`, `estado_ticket`, `prioridad_ticket`

### Tablas Principales (45+)

#### Usuarios y Autenticación
- `profiles` - Perfiles extendidos de usuarios
- `direcciones` - Direcciones de facturación y entrega

#### Productos
- `categorias` - Categorías jerárquicas
- `productos` - Productos de acero
- `especificaciones_tecnicas` - Especificaciones técnicas detalladas
- `imagenes_productos` - Galería de imágenes
- `documentos_productos` - Fichas técnicas y documentos
- `certificaciones_productos` - Certificaciones ISO, INEN, etc.

#### Inventario y Logística
- `plantas_produccion` - Plantas de Alóag y Milagro
- `inventarios` - Stock por producto y planta
- `oficinas_comerciales` - Oficinas a nivel nacional
- `centros_acopio` - Centros de reciclaje

#### Ventas
- `carritos` / `items_carrito` - Carritos de compra
- `pedidos` / `items_pedido` - Órdenes de compra
- `cotizaciones` - Sistema de cotizaciones B2B

#### Pagos y Facturación
- `pagos` - Gestión de pagos
- `facturas` - Facturación electrónica (SRI)

#### Logística y Transporte
- `transportistas` - Transportistas autorizados
- `envios` - Despachos y entregas
- `tracking_envios` - Seguimiento en tiempo real

#### Marketing y Promociones
- `historial_precios` - Historial de precios
- `precios_volumen` - Descuentos por volumen
- `promociones` / `promociones_productos`
- `banners` - Banners promocionales

#### Servicio al Cliente
- `resenas` / `respuestas_resenas`
- `tickets_soporte` / `mensajes_tickets`
- `preguntas_productos`

#### Análisis
- `historial_navegacion`
- `productos_vistos`
- `lista_deseos`

#### Sostenibilidad
- `reciclaje_registros`
- `metricas_sostenibilidad`

#### Configuración
- `configuracion_sistema`
- `configuracion_impuestos`
- `zonas_envio`

### Características Adicionales

- ✅ **Índices optimizados** para consultas rápidas
- ✅ **Triggers automáticos** para `updated_at`
- ✅ **Funciones PostgreSQL** para lógica de negocio
- ✅ **Row Level Security (RLS)** configurado
- ✅ **Políticas de seguridad** para usuarios

## 🔐 Row Level Security (RLS)

El esquema incluye políticas RLS que garantizan:

- Los usuarios solo ven sus propios datos (pedidos, carritos, direcciones)
- Los productos y categorías son visibles públicamente
- Los datos sensibles están protegidos
- Las operaciones están controladas por usuario

## 🔄 Próximos Pasos

Después de ejecutar la migración:

1. **Generar Types de TypeScript**
   ```bash
   npm run supabase:generate-types
   ```

2. **Poblar datos iniciales** (plantas, oficinas, categorías)
   - Ejecuta el script de seed que crearemos

3. **Verificar las tablas**
   - Ve al Table Editor en Supabase
   - Verifica que todas las tablas se crearon correctamente

4. **Configurar Storage Buckets** (para imágenes de productos)
   - Crea un bucket llamado `productos`
   - Crea un bucket llamado `documentos`
   - Configura las políticas de acceso

## 🐛 Troubleshooting

### Error: "relation already exists"
Si recibes errores de que las tablas ya existen, necesitas limpiar primero:

```sql
-- PRECAUCIÓN: Esto eliminará todas las tablas
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO public;
```

### Error: "type already exists"
Para eliminar tipos existentes:

```sql
DROP TYPE IF EXISTS tipo_cliente CASCADE;
-- Repite para cada tipo ENUM
```

### Error de permisos
Asegúrate de estar usando el rol `postgres` o tener permisos de superusuario.

## 📚 Documentación Adicional

- [Supabase Database Docs](https://supabase.com/docs/guides/database)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)

## ⚠️ Notas Importantes

- Esta migración está diseñada para un entorno de desarrollo
- Antes de ejecutar en producción, revisa y ajusta las políticas RLS
- Considera implementar backups automáticos
- Monitorea el rendimiento de las consultas con índices







