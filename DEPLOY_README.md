# 🚀 Guía Rápida de Deploy a Vercel

## ⚡ Deploy en 3 Pasos

### 1. Verificar Configuración
```bash
npm run check-deploy
```

### 2. Subir a GitHub
```bash
git add .
git commit -m "Ready for Vercel deploy"
git push origin main
```

### 3. Deploy en Vercel
- Ir a [vercel.com](https://vercel.com)
- Importar tu repositorio
- Configurar variables de entorno
- ¡Deploy automático!

## 🔧 Variables de Entorno

Configurar en Vercel Dashboard:

| Variable | Valor |
|----------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Tu URL de Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Tu clave anónima |
| `SUPABASE_PROJECT_REF` | Tu referencia de proyecto |

## 📖 Documentación Completa

Ver `DEPLOY_VERCEL.md` para instrucciones detalladas.

## ✅ Checklist Pre-Deploy

- [ ] Variables de entorno configuradas
- [ ] Supabase configurado para producción
- [ ] Código subido a GitHub
- [ ] Repositorio conectado con Vercel
- [ ] URLs permitidas configuradas en Supabase

¡Listo para deploy! 🎉
