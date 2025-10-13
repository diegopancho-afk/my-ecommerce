import { supabase } from './supabase'

// Tipos para auditoría
export type TipoAccionAudit = 
  | 'crear' | 'leer' | 'actualizar' | 'eliminar'
  | 'login' | 'logout' | 'buscar' | 'agregar_carrito'
  | 'remover_carrito' | 'checkout' | 'pago' | 'envio'
  | 'cancelar' | 'modificar_precio' | 'descuento'
  | 'error' | 'configuracion'

export type NivelCriticidadAudit = 'bajo' | 'medio' | 'alto' | 'critico'
export type ResultadoAccionAudit = 'exitoso' | 'fallido' | 'parcial'

interface AuditLogParams {
  accion: TipoAccionAudit
  tabla_afectada?: string
  registro_id?: string
  nivel_criticidad?: NivelCriticidadAudit
  resultado?: ResultadoAccionAudit
  datos_anteriores?: any
  datos_nuevos?: any
  campos_modificados?: string[]
  descripcion?: string
  metadata?: any
}

interface NavigationActivityParams {
  pagina: string
  ruta: string
  metodo_http?: string
  producto_id?: string
  categoria_id?: string
  pedido_id?: string
  tiempo_carga_ms?: number
  parametros_url?: any
  datos_formulario?: any
  errores?: string[]
}

interface UserMovementParams {
  usuario_id: string
  tipo_movimiento: string
  datos_anteriores?: any
  datos_nuevos?: any
  motivo?: string
}

interface InventoryMovementParams {
  producto_id: string
  planta_id: string
  tipo_movimiento: string
  cantidad: number
  unidad: string
  motivo: string
  pedido_id?: string
  lote?: string
  numero_documento?: string
  observaciones?: string
}

/**
 * Registra una actividad de navegación del usuario
 */
export const registrarActividadNavegacion = async (params: NavigationActivityParams) => {
  try {
    const { data: { session } } = await supabase.auth.getSession()
    const user = session?.user

    const { error } = await supabase.rpc('registrar_actividad_navegacion', {
      p_usuario_id: user?.id || null,
      p_session_id: session?.access_token ? session.access_token.substring(0, 20) : null,
      p_pagina: params.pagina,
      p_ruta: params.ruta,
      p_metodo_http: params.metodo_http || 'GET',
      p_producto_id: params.producto_id || null,
      p_categoria_id: params.categoria_id || null,
      p_pedido_id: params.pedido_id || null,
      p_ip_address: null, // Se puede obtener del servidor
      p_user_agent: typeof window !== 'undefined' ? navigator.userAgent : null,
      p_referrer: typeof window !== 'undefined' ? document.referrer : null,
      p_tiempo_carga_ms: params.tiempo_carga_ms || null,
      p_parametros_url: params.parametros_url || null,
      p_datos_formulario: params.datos_formulario || null,
      p_errores: params.errores || null
    })

    if (error) {
      console.error('Error registrando actividad de navegación:', error)
    }

    return { success: !error, error }
  } catch (error) {
    console.error('Error en registrarActividadNavegacion:', error)
    return { success: false, error }
  }
}

/**
 * Registra un movimiento de usuario
 */
export const registrarMovimientoUsuario = async (params: UserMovementParams) => {
  try {
    const { error } = await supabase.rpc('registrar_movimiento_usuario', {
      p_usuario_id: params.usuario_id,
      p_tipo_movimiento: params.tipo_movimiento,
      p_datos_anteriores: params.datos_anteriores || null,
      p_datos_nuevos: params.datos_nuevos || null,
      p_ip_address: null,
      p_user_agent: typeof window !== 'undefined' ? navigator.userAgent : null,
      p_administrador_id: null,
      p_motivo: params.motivo || null
    })

    if (error) {
      console.error('Error registrando movimiento de usuario:', error)
    }

    return { success: !error, error }
  } catch (error) {
    console.error('Error en registrarMovimientoUsuario:', error)
    return { success: false, error }
  }
}

/**
 * Registra un movimiento de inventario
 */
export const registrarMovimientoInventario = async (params: InventoryMovementParams) => {
  try {
    const { error } = await supabase.rpc('registrar_movimiento_inventario', {
      p_producto_id: params.producto_id,
      p_planta_id: params.planta_id,
      p_tipo_movimiento: params.tipo_movimiento,
      p_cantidad: params.cantidad,
      p_unidad: params.unidad,
      p_motivo: params.motivo,
      p_pedido_id: params.pedido_id || null,
      p_lote: params.lote || null,
      p_numero_documento: params.numero_documento || null,
      p_observaciones: params.observaciones || null
    })

    if (error) {
      console.error('Error registrando movimiento de inventario:', error)
    }

    return { success: !error, error }
  } catch (error) {
    console.error('Error en registrarMovimientoInventario:', error)
    return { success: false, error }
  }
}

/**
 * Registra un log de auditoría personalizado
 */
export const registrarAuditLog = async (params: AuditLogParams) => {
  try {
    const { data: { session } } = await supabase.auth.getSession()
    const user = session?.user

    const { error } = await supabase.rpc('crear_audit_log', {
      p_accion: params.accion,
      p_tabla_afectada: params.tabla_afectada || null,
      p_registro_id: params.registro_id || null,
      p_nivel_criticidad: params.nivel_criticidad || 'medio',
      p_resultado: params.resultado || 'exitoso',
      p_datos_anteriores: params.datos_anteriores || null,
      p_datos_nuevos: params.datos_nuevos || null,
      p_campos_modificados: params.campos_modificados || null,
      p_descripcion: params.descripcion || null,
      p_metadata: params.metadata || null
    })

    if (error) {
      console.error('Error registrando audit log:', error)
    }

    return { success: !error, error }
  } catch (error) {
    console.error('Error en registrarAuditLog:', error)
    return { success: false, error }
  }
}

/**
 * Helper para registrar login de usuario
 */
export const registrarLogin = async (usuario_id: string, metodo: 'password' | 'magic_link' | 'google') => {
  return await registrarMovimientoUsuario({
    usuario_id,
    tipo_movimiento: 'login',
    datos_nuevos: { metodo_login: metodo, timestamp: new Date().toISOString() },
    motivo: `Login exitoso mediante ${metodo}`
  })
}

/**
 * Helper para registrar logout de usuario
 */
export const registrarLogout = async (usuario_id: string) => {
  return await registrarMovimientoUsuario({
    usuario_id,
    tipo_movimiento: 'logout',
    motivo: 'Logout del sistema'
  })
}

/**
 * Helper para registrar registro de nuevo usuario
 */
export const registrarNuevoUsuario = async (usuario_id: string, datos: any) => {
  return await registrarMovimientoUsuario({
    usuario_id,
    tipo_movimiento: 'registro',
    datos_nuevos: datos,
    motivo: 'Nuevo registro de usuario'
  })
}

/**
 * Helper para registrar actualización de perfil
 */
export const registrarActualizacionPerfil = async (usuario_id: string, datos_anteriores: any, datos_nuevos: any) => {
  const camposModificados = Object.keys(datos_nuevos).filter(key => 
    datos_anteriores[key] !== datos_nuevos[key]
  )

  return await registrarMovimientoUsuario({
    usuario_id,
    tipo_movimiento: 'actualizacion_perfil',
    datos_anteriores,
    datos_nuevos,
    motivo: `Perfil actualizado. Campos modificados: ${camposModificados.join(', ')}`
  })
}

/**
 * Helper para registrar agregar dirección
 */
export const registrarAgregarDireccion = async (usuario_id: string, direccion_data: any) => {
  return await registrarMovimientoUsuario({
    usuario_id,
    tipo_movimiento: 'agregar_direccion',
    datos_nuevos: direccion_data,
    motivo: 'Nueva dirección agregada'
  })
}

/**
 * Helper para registrar eliminar dirección
 */
export const registrarEliminarDireccion = async (usuario_id: string, direccion_data: any) => {
  return await registrarMovimientoUsuario({
    usuario_id,
    tipo_movimiento: 'eliminar_direccion',
    datos_anteriores: direccion_data,
    motivo: 'Dirección eliminada'
  })
}

/**
 * Helper para registrar búsqueda
 */
export const registrarBusqueda = async (query: string, resultados: number, filtros?: any) => {
  return await registrarAuditLog({
    accion: 'buscar',
    tabla_afectada: 'productos',
    nivel_criticidad: 'bajo',
    descripcion: `Búsqueda: "${query}" - ${resultados} resultados`,
    metadata: {
      query,
      resultados,
      filtros
    }
  })
}

/**
 * Helper para registrar visualización de producto
 */
export const registrarProductView = async (producto_id: string, pagina: string, ruta: string) => {
  return await registrarActividadNavegacion({
    producto_id,
    pagina,
    ruta
  })
}

/**
 * Helper para registrar agregar al carrito
 */
export const registrarAgregarCarrito = async (producto_id: string, cantidad: number, precio: number) => {
  return await registrarAuditLog({
    accion: 'agregar_carrito',
    tabla_afectada: 'items_carrito',
    registro_id: producto_id,
    nivel_criticidad: 'bajo',
    descripcion: `Producto agregado al carrito`,
    metadata: {
      producto_id,
      cantidad,
      precio
    }
  })
}

/**
 * Helper para registrar checkout
 */
export const registrarCheckout = async (pedido_id: string, total: number, metodo_pago: string) => {
  return await registrarAuditLog({
    accion: 'checkout',
    tabla_afectada: 'pedidos',
    registro_id: pedido_id,
    nivel_criticidad: 'alto',
    descripcion: `Proceso de checkout iniciado`,
    metadata: {
      pedido_id,
      total,
      metodo_pago
    }
  })
}

/**
 * Helper para registrar creación de pedido
 */
export const registrarCrearPedido = async (pedido_id: string, numero_pedido: string, total: number, cantidad_items: number) => {
  return await registrarAuditLog({
    accion: 'crear',
    tabla_afectada: 'pedidos',
    registro_id: pedido_id,
    nivel_criticidad: 'alto',
    descripcion: `Pedido creado exitosamente`,
    metadata: {
      pedido_id,
      numero_pedido,
      total,
      cantidad_items
    }
  })
}

/**
 * Helper para registrar errores
 */
export const registrarError = async (error: Error, contexto?: string) => {
  return await registrarAuditLog({
    accion: 'error',
    nivel_criticidad: 'alto',
    resultado: 'fallido',
    descripcion: `Error: ${error.message}`,
    metadata: {
      error_message: error.message,
      error_stack: error.stack,
      contexto
    }
  })
}

/**
 * Hook para registrar automáticamente la navegación
 */
export const useNavigationTracking = () => {
  const trackPageView = (pagina: string, ruta: string, tiempo_carga_ms?: number) => {
    registrarActividadNavegacion({
      pagina,
      ruta,
      tiempo_carga_ms
    })
  }

  const trackProductView = (producto_id: string, pagina: string, ruta: string) => {
    registrarActividadNavegacion({
      pagina,
      ruta,
      producto_id
    })
  }

  const trackCategoryView = (categoria_id: string, pagina: string, ruta: string) => {
    registrarActividadNavegacion({
      pagina,
      ruta,
      categoria_id
    })
  }

  return {
    trackPageView,
    trackProductView,
    trackCategoryView
  }
}

/**
 * Utilidad para obtener información del navegador
 */
export const getBrowserInfo = () => {
  if (typeof window === 'undefined') return null

  return {
    user_agent: navigator.userAgent,
    language: navigator.language,
    platform: navigator.platform,
    cookie_enabled: navigator.cookieEnabled,
    screen_resolution: `${screen.width}x${screen.height}`,
    viewport: `${window.innerWidth}x${window.innerHeight}`,
    referrer: document.referrer,
    url: window.location.href
  }
}

/**
 * Utilidad para medir tiempo de carga de páginas
 */
export const measurePageLoadTime = () => {
  if (typeof window === 'undefined') return null

  return {
    dom_content_loaded: performance.timing.domContentLoadedEventEnd - performance.timing.navigationStart,
    load_complete: performance.timing.loadEventEnd - performance.timing.navigationStart,
    first_paint: performance.getEntriesByType('paint').find(entry => entry.name === 'first-paint')?.startTime,
    first_contentful_paint: performance.getEntriesByType('paint').find(entry => entry.name === 'first-contentful-paint')?.startTime
  }
}
