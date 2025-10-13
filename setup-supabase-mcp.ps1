# Script de configuración de Supabase MCP para Windows
# Ejecutar como: .\setup-supabase-mcp.ps1

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "   Configuración de Supabase MCP para Cursor    " -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# Verificar si Python está instalado
Write-Host "Verificando Python..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✓ Python encontrado: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Python no encontrado. Por favor, instala Python 3.10 o superior." -ForegroundColor Red
    Write-Host "  Descarga desde: https://www.python.org/downloads/" -ForegroundColor Yellow
    exit 1
}

Write-Host ""

# Preguntar si desea instalar pipx
Write-Host "¿Deseas instalar pipx (recomendado)? (S/N): " -ForegroundColor Yellow -NoNewline
$installPipx = Read-Host

if ($installPipx -eq "S" -or $installPipx -eq "s") {
    Write-Host "Instalando pipx..." -ForegroundColor Yellow
    python -m pip install --user pipx
    python -m pipx ensurepath
    Write-Host "✓ pipx instalado correctamente" -ForegroundColor Green
    
    # Actualizar el PATH para la sesión actual
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","User") + ";" + [System.Environment]::GetEnvironmentVariable("Path","Machine")
}

Write-Host ""

# Instalar supabase-mcp-server
Write-Host "Instalando supabase-mcp-server..." -ForegroundColor Yellow
try {
    pipx install supabase-mcp-server 2>&1 | Out-Null
    Write-Host "✓ supabase-mcp-server instalado correctamente" -ForegroundColor Green
} catch {
    Write-Host "✗ Error al instalar. Intenta manualmente: pipx install supabase-mcp-server" -ForegroundColor Red
}

Write-Host ""

# Encontrar la ruta del ejecutable
Write-Host "Buscando el ejecutable de supabase-mcp-server..." -ForegroundColor Yellow
try {
    $execPath = (where.exe supabase-mcp-server 2>&1) | Select-Object -First 1
    Write-Host "✓ Encontrado en: $execPath" -ForegroundColor Green
    Write-Host ""
    Write-Host "Copia esta ruta para la configuración de Cursor:" -ForegroundColor Cyan
    Write-Host $execPath -ForegroundColor White
} catch {
    Write-Host "✗ No se encontró el ejecutable" -ForegroundColor Red
}

Write-Host ""

# Crear directorio de configuración
Write-Host "Creando directorio de configuración..." -ForegroundColor Yellow
$configDir = "$env:APPDATA\supabase-mcp"
New-Item -ItemType Directory -Force -Path $configDir | Out-Null
Write-Host "✓ Directorio creado: $configDir" -ForegroundColor Green

Write-Host ""

# Preguntar si desea configurar las variables de entorno ahora
Write-Host "¿Deseas configurar las variables de entorno ahora? (S/N): " -ForegroundColor Yellow -NoNewline
$configureEnv = Read-Host

if ($configureEnv -eq "S" -or $configureEnv -eq "s") {
    Write-Host ""
    Write-Host "Ingresa las credenciales de tu proyecto Supabase:" -ForegroundColor Cyan
    Write-Host "(Puedes encontrarlas en https://app.supabase.com → Tu Proyecto → Settings)" -ForegroundColor Gray
    Write-Host ""
    
    Write-Host "Project Reference ID: " -ForegroundColor Yellow -NoNewline
    $projectRef = Read-Host
    
    Write-Host "Database Password: " -ForegroundColor Yellow -NoNewline
    $dbPassword = Read-Host -AsSecureString
    $dbPasswordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($dbPassword))
    
    Write-Host "Region (ej: us-east-1): " -ForegroundColor Yellow -NoNewline
    $region = Read-Host
    
    Write-Host "Access Token (opcional, Enter para omitir): " -ForegroundColor Yellow -NoNewline
    $accessToken = Read-Host
    
    Write-Host "Service Role Key (opcional, Enter para omitir): " -ForegroundColor Yellow -NoNewline
    $serviceRoleKey = Read-Host
    
    # Crear archivo .env
    $envContent = @"
# Variables requeridas
SUPABASE_PROJECT_REF=$projectRef
SUPABASE_DB_PASSWORD=$dbPasswordPlain
SUPABASE_REGION=$region
"@
    
    if ($accessToken) {
        $envContent += "`nSUPABASE_ACCESS_TOKEN=$accessToken"
    }
    
    if ($serviceRoleKey) {
        $envContent += "`nSUPABASE_SERVICE_ROLE_KEY=$serviceRoleKey"
    }
    
    $envPath = "$configDir\.env"
    $envContent | Out-File -FilePath $envPath -Encoding UTF8
    Write-Host ""
    Write-Host "✓ Variables de entorno guardadas en: $envPath" -ForegroundColor Green
} else {
    Write-Host "Recuerda configurar manualmente el archivo: $configDir\.env" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "           Configuración Completada              " -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Próximos pasos:" -ForegroundColor Yellow
Write-Host "1. Abre Cursor" -ForegroundColor White
Write-Host "2. Ve a Settings → Features → MCP Servers" -ForegroundColor White
Write-Host "3. Añade la siguiente configuración:" -ForegroundColor White
Write-Host ""
Write-Host '{' -ForegroundColor Gray
Write-Host '  "supabase": {' -ForegroundColor Gray
if ($execPath) {
    $escapedPath = $execPath -replace '\\', '\\'
    Write-Host "    `"command`": `"$escapedPath`"" -ForegroundColor Gray
} else {
    Write-Host '    "command": "C:\\Users\\TuUsuario\\.local\\bin\\supabase-mcp-server.exe"' -ForegroundColor Gray
}
Write-Host '  }' -ForegroundColor Gray
Write-Host '}' -ForegroundColor Gray
Write-Host ""
Write-Host "4. Reinicia Cursor" -ForegroundColor White
Write-Host "5. Verifica que el servidor aparezca con un punto verde" -ForegroundColor White
Write-Host ""
Write-Host "Para más detalles, consulta: SUPABASE_MCP_SETUP.md" -ForegroundColor Cyan
Write-Host ""






