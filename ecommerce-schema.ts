/**
 * ESQUEMA DE BASE DE DATOS PARA ECOMMERCE DE ADELCA
 * 
 * Adelca es una empresa siderúrgica ecuatoriana líder en reciclaje y fabricación de acero,
 * con plantas de producción en Alóag y Milagro, oficinas comerciales a nivel nacional,
 * un desguace de buques en Durán y centros de acopio en todo el país.
 * 
 * Este esquema está diseñado para soportar:
 * - Ventas B2B y B2C de productos de acero
 * - Gestión de inventario multi-planta
 * - Cotizaciones y ventas a crédito
 * - Logística de productos de gran tonelaje
 * - Especificaciones técnicas y certificaciones
 */

// ============================================================================
// ENUMS Y TIPOS
// ============================================================================

export enum TipoCliente {
  EMPRESA = 'empresa',
  CONSTRUCTOR = 'constructor',
  PARTICULAR = 'particular',
  DISTRIBUIDOR = 'distribuidor',
}

export enum TipoDireccion {
  FACTURACION = 'facturacion',
  ENTREGA = 'entrega',
}

export enum EstadoPedido {
  COTIZACION = 'cotizacion',
  CONFIRMADO = 'confirmado',
  EN_PRODUCCION = 'en_produccion',
  LISTO_DESPACHO = 'listo_despacho',
  EN_TRANSITO = 'en_transito',
  ENTREGADO = 'entregado',
  CANCELADO = 'cancelado',
}

export enum MetodoPago {
  TRANSFERENCIA = 'transferencia',
  CREDITO = 'credito',
  EFECTIVO = 'efectivo',
  CHEQUE = 'cheque',
  TARJETA = 'tarjeta',
}

export enum TipoEntrega {
  RETIRO_PLANTA = 'retiro_planta',
  ENVIO_DIRECCION = 'envio_direccion',
}

export enum UnidadMedida {
  KG = 'kg',
  TON = 'ton',
  BARRA = 'barra',
  ROLLO = 'rollo',
  MT = 'mt',
  M2 = 'm2',
  UNIDAD = 'unidad',
}

export enum EstadoPago {
  PENDIENTE = 'pendiente',
  VERIFICANDO = 'verificando',
  APROBADO = 'aprobado',
  RECHAZADO = 'rechazado',
}

export enum EstadoEnvio {
  PREPARANDO = 'preparando',
  DESPACHADO = 'despachado',
  EN_RUTA = 'en_ruta',
  ENTREGADO = 'entregado',
  DEVUELTO = 'devuelto',
}

export enum TipoDocumento {
  FICHA_TECNICA = 'ficha_tecnica',
  CERTIFICADO = 'certificado',
  HOJA_SEGURIDAD = 'hoja_seguridad',
  CATALOGO = 'catalogo',
}

export enum TipoPromocion {
  DESCUENTO_PORCENTAJE = 'descuento_porcentaje',
  DESCUENTO_FIJO = 'descuento_fijo',
  ENVIO_GRATIS = 'envio_gratis',
  PRECIO_ESPECIAL = 'precio_especial',
}

export enum EstadoTicket {
  ABIERTO = 'abierto',
  EN_PROCESO = 'en_proceso',
  RESUELTO = 'resuelto',
  CERRADO = 'cerrado',
}

export enum PrioridadTicket {
  BAJA = 'baja',
  MEDIA = 'media',
  ALTA = 'alta',
  URGENTE = 'urgente',
}

// ============================================================================
// ENTIDADES DE USUARIOS Y AUTENTICACIÓN
// ============================================================================

/**
 * Perfil extendido de usuario
 * Complementa la tabla auth.users de Supabase
 */
export interface Profile {
  id: string; // UUID, FK a auth.users
  tipo_cliente: TipoCliente;
  razon_social?: string;
  ruc?: string;
  telefono: string;
  cargo_contacto?: string;
  credito_aprobado: boolean;
  limite_credito?: number; // En USD
  credito_disponible?: number;
  email_facturacion?: string;
  observaciones?: string;
  created_at: Date;
  updated_at: Date;
}

/**
 * Direcciones de usuario (facturación y entrega)
 */
export interface Direccion {
  id: string;
  user_id: string;
  tipo: TipoDireccion;
  nombre_contacto: string;
  telefono_contacto: string;
  provincia: string;
  ciudad: string;
  direccion_completa: string;
  referencia?: string;
  codigo_postal?: string;
  latitud?: number;
  longitud?: number;
  is_default: boolean;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

// ============================================================================
// ENTIDADES DE PRODUCTOS
// ============================================================================

/**
 * Categorías de productos (jerárquica)
 */
export interface Categoria {
  id: string;
  nombre: string; // ej: 'Barras', 'Perfiles', 'Mallas', 'Alambrón'
  slug: string;
  descripcion?: string;
  parent_id?: string; // Para subcategorías
  imagen_url?: string;
  orden: number;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

/**
 * Productos de acero
 */
export interface Producto {
  id: string;
  categoria_id: string;
  codigo_producto: string; // SKU único de Adelca
  nombre: string;
  descripcion: string;
  descripcion_tecnica?: string;
  es_bajo_pedido: boolean; // Algunos productos se fabrican bajo pedido
  peso_unitario_kg?: number;
  unidad_medida: UnidadMedida;
  precio_base: number; // Precio por unidad en USD
  moneda: string; // 'USD'
  margen_negociacion?: number; // % de margen para ventas empresariales
  activo: boolean;
  destacado: boolean;
  nuevo: boolean;
  stock_minimo?: number; // Para alertas
  created_at: Date;
  updated_at: Date;
}

/**
 * Especificaciones técnicas de productos
 */
export interface EspecificacionTecnica {
  id: string;
  producto_id: string;
  norma_tecnica?: string; // ej: 'ASTM A706', 'NTE INEN 2415'
  grado_acero?: string; // ej: 'Grado 60', 'A36'
  diametro?: string; // ej: '8mm', '12mm', '1/2"'
  longitud?: string; // ej: '6m', '12m'
  espesor?: string;
  ancho?: string;
  resistencia?: string; // ej: '420 MPa'
  acabado?: string; // ej: 'Corrugado', 'Liso'
  composicion_quimica?: string;
  propiedades_mecanicas?: string;
  created_at: Date;
  updated_at: Date;
}

/**
 * Imágenes de productos
 */
export interface ImagenProducto {
  id: string;
  producto_id: string;
  url: string;
  alt_text?: string;
  orden: number;
  es_principal: boolean;
  created_at: Date;
}

/**
 * Fichas técnicas y documentos de productos
 */
export interface DocumentoProducto {
  id: string;
  producto_id: string;
  nombre_archivo: string;
  url_documento: string;
  tipo: TipoDocumento;
  tamanio_bytes?: number;
  created_at: Date;
}

/**
 * Certificaciones de productos
 */
export interface CertificacionProducto {
  id: string;
  producto_id: string;
  tipo_certificacion: string; // ej: 'ISO 9001', 'INEN'
  organismo_certificador: string;
  numero_certificado: string;
  fecha_emision: Date;
  fecha_vencimiento?: Date;
  documento_url?: string;
  created_at: Date;
}

// ============================================================================
// ENTIDADES DE INVENTARIO Y LOGÍSTICA
// ============================================================================

/**
 * Plantas de producción de Adelca
 */
export interface PlantaProduccion {
  id: string;
  nombre: string; // ej: 'Alóag', 'Milagro'
  codigo: string;
  provincia: string;
  ciudad: string;
  direccion: string;
  telefono?: string;
  email?: string;
  capacidad_produccion_ton?: number; // Capacidad mensual
  atiende_retiros: boolean;
  horario_atencion?: string;
  latitud?: number;
  longitud?: number;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

/**
 * Inventario por producto y planta
 */
export interface Inventario {
  id: string;
  producto_id: string;
  planta_id: string;
  cantidad_disponible: number;
  cantidad_reservada: number; // Stock reservado por pedidos pendientes
  unidad: UnidadMedida;
  lote?: string;
  fecha_produccion?: Date;
  fecha_actualizacion: Date;
  ubicacion_almacen?: string;
  observaciones?: string;
}

/**
 * Oficinas comerciales de Adelca
 */
export interface OficinaComercial {
  id: string;
  nombre: string;
  codigo: string;
  provincia: string;
  ciudad: string;
  direccion: string;
  telefono: string;
  email: string;
  atiende_retiros: boolean;
  horario_atencion: string;
  latitud?: number;
  longitud?: number;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

/**
 * Centros de acopio de chatarra
 */
export interface CentroAcopio {
  id: string;
  nombre: string;
  codigo: string;
  provincia: string;
  ciudad: string;
  direccion: string;
  telefono?: string;
  tipo_material_aceptado: string[]; // ['chatarra', 'buques', 'acero']
  horario: string;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

// ============================================================================
// ENTIDADES DE VENTAS
// ============================================================================

/**
 * Carrito de compras
 */
export interface Carrito {
  id: string;
  user_id: string;
  created_at: Date;
  updated_at: Date;
}

/**
 * Items del carrito
 */
export interface ItemCarrito {
  id: string;
  carrito_id: string;
  producto_id: string;
  cantidad: number;
  unidad: UnidadMedida;
  precio_unitario: number; // Precio al momento de agregar
  planta_origen_id?: string; // Planta preferida para despacho
  notas_especiales?: string;
  created_at: Date;
  updated_at: Date;
}

/**
 * Pedidos
 */
export interface Pedido {
  id: string;
  numero_pedido: string; // Formato: PED-2024-00001
  user_id: string;
  estado: EstadoPedido;
  subtotal: number;
  impuestos: number; // IVA
  descuento: number;
  costo_transporte: number;
  total: number;
  metodo_pago: MetodoPago;
  tipo_entrega: TipoEntrega;
  direccion_entrega_id?: string;
  planta_retiro_id?: string; // Si es retiro en planta
  fecha_entrega_estimada?: Date;
  fecha_entrega_real?: Date;
  notas_cliente?: string;
  notas_internas?: string;
  vendedor_id?: string; // Usuario que procesó el pedido
  aprobado_por?: string; // Para ventas a crédito
  created_at: Date;
  updated_at: Date;
}

/**
 * Items del pedido
 */
export interface ItemPedido {
  id: string;
  pedido_id: string;
  producto_id: string;
  cantidad: number;
  unidad: UnidadMedida;
  precio_unitario: number;
  descuento: number;
  subtotal: number;
  planta_origen_id: string;
  lote?: string;
  peso_total_kg?: number; // Para logística
  created_at: Date;
}

/**
 * Cotizaciones
 */
export interface Cotizacion {
  id: string;
  pedido_id: string;
  codigo_cotizacion: string; // Formato: COT-2024-00001
  vigencia_hasta: Date;
  observaciones_vendedor?: string;
  condiciones_comerciales?: string;
  tiempo_entrega_estimado?: string;
  aprobada: boolean;
  fecha_aprobacion?: Date;
  created_at: Date;
  updated_at: Date;
}

// ============================================================================
// ENTIDADES DE PAGOS Y FACTURACIÓN
// ============================================================================

/**
 * Pagos
 */
export interface Pago {
  id: string;
  pedido_id: string;
  monto: number;
  metodo_pago: MetodoPago;
  estado: EstadoPago;
  fecha_pago?: Date;
  referencia_bancaria?: string;
  banco_origen?: string;
  comprobante_url?: string;
  verificado_por?: string; // Usuario que verificó el pago
  observaciones?: string;
  created_at: Date;
  updated_at: Date;
}

/**
 * Facturas
 */
export interface Factura {
  id: string;
  pedido_id: string;
  numero_factura: string; // Formato: 001-001-000001234
  fecha_emision: Date;
  subtotal: number;
  descuento: number;
  subtotal_12: number; // Base imponible IVA 12%
  subtotal_0: number; // Base imponible IVA 0%
  iva: number;
  total: number;
  archivo_pdf_url?: string;
  archivo_xml_url?: string;
  sri_autorizacion?: string;
  sri_clave_acceso?: string;
  sri_fecha_autorizacion?: Date;
  created_at: Date;
}

// ============================================================================
// ENTIDADES DE LOGÍSTICA Y TRANSPORTE
// ============================================================================

/**
 * Transportistas
 */
export interface Transportista {
  id: string;
  nombre: string;
  ruc: string;
  telefono: string;
  email?: string;
  tipo_vehiculo: string; // 'camión', 'trailer', 'furgón'
  capacidad_carga_kg: number;
  placa_vehiculo?: string;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

/**
 * Envíos
 */
export interface Envio {
  id: string;
  pedido_id: string;
  transportista_id?: string;
  placa_vehiculo: string;
  conductor_nombre: string;
  conductor_cedula: string;
  conductor_telefono?: string;
  fecha_despacho: Date;
  fecha_entrega_estimada: Date;
  fecha_entrega_real?: Date;
  estado: EstadoEnvio;
  guia_remision: string; // Número de guía
  peso_total_kg: number;
  firma_recepcion_url?: string;
  observaciones?: string;
  created_at: Date;
  updated_at: Date;
}

/**
 * Tracking de envío
 */
export interface TrackingEnvio {
  id: string;
  envio_id: string;
  estado: EstadoEnvio;
  ubicacion?: string;
  descripcion: string;
  latitud?: number;
  longitud?: number;
  fecha_hora: Date;
  created_at: Date;
}

// ============================================================================
// ENTIDADES DE PRECIOS Y PROMOCIONES
// ============================================================================

/**
 * Historial de precios (para tracking de variaciones)
 */
export interface HistorialPrecio {
  id: string;
  producto_id: string;
  precio_anterior: number;
  precio_nuevo: number;
  motivo?: string;
  usuario_id?: string;
  fecha_cambio: Date;
}

/**
 * Precios por volumen (descuentos por cantidad)
 */
export interface PrecioVolumen {
  id: string;
  producto_id: string;
  cantidad_minima: number;
  cantidad_maxima?: number;
  precio_unitario: number;
  porcentaje_descuento?: number;
  activo: boolean;
  created_at: Date;
}

/**
 * Promociones
 */
export interface Promocion {
  id: string;
  nombre: string;
  descripcion?: string;
  tipo: TipoPromocion;
  valor: number; // Porcentaje o monto fijo
  fecha_inicio: Date;
  fecha_fin: Date;
  cantidad_minima?: number; // Compra mínima para aplicar
  monto_minimo?: number;
  codigo_promocional?: string;
  usos_maximos?: number; // Límite de usos total
  usos_por_cliente?: number; // Límite por cliente
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

/**
 * Productos aplicables a una promoción
 */
export interface PromocionProducto {
  id: string;
  promocion_id: string;
  producto_id?: string; // null = aplica a todos los productos
  categoria_id?: string; // null = aplica individualmente
  created_at: Date;
}

/**
 * Banners promocionales
 */
export interface Banner {
  id: string;
  titulo: string;
  descripcion?: string;
  imagen_url: string;
  imagen_mobile_url?: string;
  enlace?: string;
  tipo: string; // 'home', 'categoria', 'producto'
  orden: number;
  fecha_inicio?: Date;
  fecha_fin?: Date;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

// ============================================================================
// ENTIDADES DE SERVICIO AL CLIENTE
// ============================================================================

/**
 * Reseñas de productos
 */
export interface Resena {
  id: string;
  producto_id: string;
  user_id: string;
  pedido_id?: string; // Verificar que compró el producto
  calificacion: number; // 1-5
  titulo?: string;
  comentario?: string;
  ventajas?: string;
  desventajas?: string;
  recomendado: boolean;
  aprobado: boolean;
  moderado_por?: string;
  fecha: Date;
  created_at: Date;
  updated_at: Date;
}

/**
 * Respuestas a reseñas
 */
export interface RespuestaResena {
  id: string;
  resena_id: string;
  user_id: string;
  respuesta: string;
  es_oficial: boolean; // Respuesta oficial de Adelca
  created_at: Date;
}

/**
 * Tickets de soporte
 */
export interface TicketSoporte {
  id: string;
  numero_ticket: string; // Formato: TKT-2024-00001
  user_id: string;
  pedido_id?: string;
  producto_id?: string;
  asunto: string;
  descripcion: string;
  estado: EstadoTicket;
  prioridad: PrioridadTicket;
  categoria?: string; // 'producto', 'entrega', 'facturación', 'técnico'
  asignado_a?: string; // Usuario del equipo de soporte
  fecha_resolucion?: Date;
  created_at: Date;
  updated_at: Date;
}

/**
 * Mensajes de ticket
 */
export interface MensajeTicket {
  id: string;
  ticket_id: string;
  user_id: string;
  mensaje: string;
  adjuntos_url?: string[];
  es_interno: boolean; // Solo visible para el equipo
  created_at: Date;
}

/**
 * Preguntas frecuentes sobre productos
 */
export interface PreguntaProducto {
  id: string;
  producto_id: string;
  user_id: string;
  pregunta: string;
  respuesta?: string;
  respondido_por?: string;
  aprobado: boolean;
  fecha_pregunta: Date;
  fecha_respuesta?: Date;
}

// ============================================================================
// ENTIDADES DE ANÁLISIS Y REPORTES
// ============================================================================

/**
 * Historial de navegación (para análisis)
 */
export interface HistorialNavegacion {
  id: string;
  user_id?: string; // Puede ser anónimo
  session_id: string;
  pagina: string;
  producto_id?: string;
  categoria_id?: string;
  referrer?: string;
  fecha_hora: Date;
}

/**
 * Productos vistos recientemente
 */
export interface ProductoVisto {
  id: string;
  user_id: string;
  producto_id: string;
  fecha_hora: Date;
}

/**
 * Lista de deseos
 */
export interface ListaDeseos {
  id: string;
  user_id: string;
  producto_id: string;
  notas?: string;
  notificar_disponibilidad: boolean;
  notificar_descuento: boolean;
  created_at: Date;
}

// ============================================================================
// ENTIDADES DE RECICLAJE Y SOSTENIBILIDAD
// ============================================================================

/**
 * Registro de reciclaje de materiales
 * Para tracking de sostenibilidad de Adelca
 */
export interface ReciclajeRegistro {
  id: string;
  fecha: Date;
  centro_acopio_id: string;
  tipo_material: string; // 'chatarra', 'buques', 'acero'
  peso_kg: number;
  origen?: string;
  proveedor?: string;
  observaciones?: string;
  created_at: Date;
}

/**
 * Métricas de sostenibilidad
 */
export interface MetricaSostenibilidad {
  id: string;
  periodo: string; // 'mes-año'
  toneladas_recicladas: number;
  co2_evitado_kg: number;
  energia_ahorrada_kwh: number;
  created_at: Date;
}

// ============================================================================
// ENTIDADES DE CONFIGURACIÓN
// ============================================================================

/**
 * Configuración general del sistema
 */
export interface ConfiguracionSistema {
  id: string;
  clave: string;
  valor: string;
  tipo: string; // 'string', 'number', 'boolean', 'json'
  descripcion?: string;
  actualizado_por?: string;
  updated_at: Date;
}

/**
 * Configuración de impuestos
 */
export interface ConfiguracionImpuesto {
  id: string;
  nombre: string; // 'IVA'
  porcentaje: number; // 12
  activo: boolean;
  fecha_inicio: Date;
  fecha_fin?: Date;
  created_at: Date;
}

/**
 * Zonas de envío y tarifas
 */
export interface ZonaEnvio {
  id: string;
  nombre: string;
  provincias: string[]; // ['Pichincha', 'Guayas']
  ciudades?: string[];
  tarifa_base: number;
  tarifa_por_kg?: number;
  tiempo_entrega_dias: number;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

// ============================================================================
// TIPOS DE RESPUESTA PARA APIs
// ============================================================================

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// ============================================================================
// TIPOS PARA CÁLCULOS
// ============================================================================

export interface ResumenCarrito {
  items: ItemCarrito[];
  subtotal: number;
  descuento: number;
  impuestos: number;
  costoTransporte: number;
  total: number;
  pesoTotalKg: number;
}

export interface ResumenPedido {
  pedido: Pedido;
  items: ItemPedido[];
  subtotal: number;
  descuento: number;
  impuestos: number;
  costoTransporte: number;
  total: number;
  pesoTotalKg: number;
  direccionEntrega?: Direccion;
  factura?: Factura;
  pagos: Pago[];
  envio?: Envio;
}

