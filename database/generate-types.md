# Generar Types de TypeScript desde Supabase

Una vez que hayas ejecutado las migraciones, necesitas generar los types de TypeScript para tener autocompletado y type-safety en tu aplicación.

## 🚀 Métodos de Generación

### Opción 1: Usando Supabase CLI (Recomendado)

1. **Instalar Supabase CLI** (si no lo tienes):
```bash
npm install -g supabase
```

2. **Inicializar Supabase en el proyecto**:
```bash
supabase init
```

3. **Configurar el proyecto** editando `supabase/config.toml`:
```toml
project_id = "tu-project-ref-id"
```

4. **Generar los types**:
```bash
supabase gen types typescript --project-id tu-project-ref-id > src/types/database.types.ts
```

O si prefieres usar variables de entorno:

```bash
supabase gen types typescript --project-id $SUPABASE_PROJECT_REF > src/types/database.types.ts
```

### Opción 2: Usando npx (Sin instalación global)

```bash
npx supabase gen types typescript --project-id tu-project-ref-id > src/types/database.types.ts
```

### Opción 3: Usando la API de Supabase

Puedes obtener los types directamente de la API:

```bash
curl "https://api.supabase.com/v1/projects/tu-project-ref/types/typescript" \
  -H "Authorization: Bearer tu-access-token" \
  > src/types/database.types.ts
```

Para obtener tu access token:
1. Ve a https://app.supabase.com/account/tokens
2. Genera un nuevo token
3. Úsalo en el comando anterior

### Opción 4: Copiar desde el Dashboard

1. Ve a tu proyecto en https://app.supabase.com
2. Navega a **Settings** → **API**
3. Scroll hasta la sección **TypeScript Types**
4. Copia el código generado
5. Pégalo en `src/types/database.types.ts`

## 📦 Agregar Script al package.json

Agrega este script a tu `package.json` para facilitar la regeneración:

```json
{
  "scripts": {
    "types:generate": "supabase gen types typescript --project-id $SUPABASE_PROJECT_REF > src/types/database.types.ts",
    "types:generate:local": "supabase gen types typescript --local > src/types/database.types.ts"
  }
}
```

Luego puedes ejecutar:
```bash
npm run types:generate
```

## 🔧 Usar los Types Generados

Una vez generados los types, úsalos en tu código:

### Configurar el cliente de Supabase con tipos

```typescript
// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';
import { Database } from '@/types/database.types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);
```

### Ejemplos de uso con types

```typescript
// Obtener productos con autocompletado
const { data: productos, error } = await supabase
  .from('productos')
  .select('*')
  .eq('activo', true);

// Type: Database['public']['Tables']['productos']['Row'][]

// Insertar un producto con validación de tipos
const { data, error } = await supabase
  .from('productos')
  .insert({
    categoria_id: 'uuid-here',
    codigo_producto: 'BAR-001',
    nombre: 'Barra Corrugada',
    descripcion: 'Barra de acero corrugado',
    precio_base: 10.50,
    unidad_medida: 'barra',
    activo: true,
    destacado: false,
    nuevo: false
  });

// Crear un pedido con relaciones
const { data: pedido, error } = await supabase
  .from('pedidos')
  .insert({
    user_id: userId,
    numero_pedido: 'PED-2024-00001',
    estado: 'cotizacion',
    subtotal: 100,
    impuestos: 12,
    descuento: 0,
    costo_transporte: 25,
    total: 137,
    metodo_pago: 'transferencia',
    tipo_entrega: 'envio_direccion'
  })
  .select()
  .single();
```

### Tipos útiles para componentes

```typescript
import { Database } from '@/types/database.types';

// Tipos individuales de tablas
export type Producto = Database['public']['Tables']['productos']['Row'];
export type ProductoInsert = Database['public']['Tables']['productos']['Insert'];
export type ProductoUpdate = Database['public']['Tables']['productos']['Update'];

export type Pedido = Database['public']['Tables']['pedidos']['Row'];
export type ItemPedido = Database['public']['Tables']['items_pedido']['Row'];
export type Categoria = Database['public']['Tables']['categorias']['Row'];

// Tipos para ENUMs
export type UnidadMedida = Database['public']['Enums']['unidad_medida'];
export type EstadoPedido = Database['public']['Enums']['estado_pedido'];
export type MetodoPago = Database['public']['Enums']['metodo_pago'];

// Tipos extendidos con relaciones
export type ProductoConCategoria = Producto & {
  categoria: Categoria;
};

export type PedidoCompleto = Pedido & {
  items: ItemPedido[];
  direccion_entrega: Direccion;
};
```

## 🔄 Actualizar Types Cuando Cambies el Schema

Cada vez que hagas cambios en la base de datos (agregar columnas, tablas, etc.), debes regenerar los types:

```bash
npm run types:generate
```

O si usas Supabase localmente:

```bash
npm run types:generate:local
```

## ✨ Beneficios de Usar Types

1. **Autocompletado** - Tu IDE te sugerirá nombres de columnas y tablas
2. **Type Safety** - Evita errores en tiempo de compilación
3. **Documentación** - Los tipos sirven como documentación viva
4. **Refactoring** - Más fácil y seguro refactorizar tu código
5. **IntelliSense** - Mejor experiencia de desarrollo

## 🐛 Troubleshooting

### Error: "Command not found: supabase"

Instala Supabase CLI:
```bash
npm install -g supabase
```

### Error: "Project not found"

Verifica que tu `SUPABASE_PROJECT_REF` sea correcto. Encuéntralo en:
- Dashboard → Settings → General → Reference ID

### Los types no se actualizan

1. Verifica que la migración se haya ejecutado correctamente
2. Espera unos segundos (la API puede tomar un momento)
3. Regenera los types

### Errores de TypeScript después de generar types

Si obtienes errores de TypeScript, puede ser que:
1. Los types generados no coincidan con tu esquema actual
2. Necesites actualizar `@supabase/supabase-js` a la última versión
3. Haya conflictos con tipos existentes (renombra o elimina los antiguos)

## 📚 Referencias

- [Supabase TypeScript Support](https://supabase.com/docs/reference/javascript/typescript-support)
- [Supabase CLI Reference](https://supabase.com/docs/reference/cli)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)







