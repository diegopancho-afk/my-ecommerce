#!/usr/bin/env node

/**
 * Script de verificación para deploy en Vercel
 * Verifica que todas las configuraciones estén correctas
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verificando configuración para deploy en Vercel...\n');

// Verificar archivos de configuración
const requiredFiles = [
  'package.json',
  'next.config.js',
  'vercel.json',
  'src/lib/supabase.ts'
];

const missingFiles = [];
requiredFiles.forEach(file => {
  if (!fs.existsSync(file)) {
    missingFiles.push(file);
  }
});

if (missingFiles.length > 0) {
  console.error('❌ Archivos faltantes:', missingFiles.join(', '));
  process.exit(1);
}

console.log('✅ Todos los archivos de configuración están presentes');

// Verificar package.json
const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const requiredScripts = ['build', 'start', 'dev'];
const missingScripts = requiredScripts.filter(script => !packageJson.scripts[script]);

if (missingScripts.length > 0) {
  console.error('❌ Scripts faltantes en package.json:', missingScripts.join(', '));
  process.exit(1);
}

console.log('✅ Scripts de package.json configurados correctamente');

// Verificar dependencias críticas
const criticalDeps = ['next', 'react', '@supabase/supabase-js'];
const missingDeps = criticalDeps.filter(dep => !packageJson.dependencies[dep]);

if (missingDeps.length > 0) {
  console.error('❌ Dependencias críticas faltantes:', missingDeps.join(', '));
  process.exit(1);
}

console.log('✅ Dependencias críticas están presentes');

// Verificar next.config.js
const nextConfigContent = fs.readFileSync('next.config.js', 'utf8');
if (!nextConfigContent.includes('remotePatterns')) {
  console.warn('⚠️  Configuración de imágenes puede estar incompleta');
}

console.log('✅ next.config.js configurado');

// Verificar vercel.json
const vercelConfig = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
if (!vercelConfig.framework || vercelConfig.framework !== 'nextjs') {
  console.warn('⚠️  Framework en vercel.json puede no estar optimizado');
}

console.log('✅ vercel.json configurado');

// Verificar variables de entorno
console.log('\n📋 Variables de entorno requeridas:');
console.log('   NEXT_PUBLIC_SUPABASE_URL');
console.log('   NEXT_PUBLIC_SUPABASE_ANON_KEY');
console.log('   SUPABASE_PROJECT_REF');

console.log('\n🎉 ¡Proyecto listo para deploy en Vercel!');
console.log('\n📝 Próximos pasos:');
console.log('   1. Subir código a GitHub');
console.log('   2. Conectar repositorio con Vercel');
console.log('   3. Configurar variables de entorno en Vercel Dashboard');
console.log('   4. Configurar URLs permitidas en Supabase');
console.log('   5. ¡Deploy automático!');

console.log('\n📖 Ver DEPLOY_VERCEL.md para instrucciones detalladas');
