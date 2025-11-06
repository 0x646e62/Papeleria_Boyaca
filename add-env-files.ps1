# Script para agregar archivo .env a todas las ramas de microservicios
# Y asegurar que no esté en .gitignore

$envContent = @"
# ==========================================
# Variables de Entorno para Docker Compose
# ==========================================
# Copiar este archivo a .env y completar con tus credenciales

# Base de Datos Supabase (PostgreSQL)
DATABASE_URL=jdbc:postgresql://aws-1-us-east-2.pooler.supabase.com:5432/postgres?sslmode=require
DATABASE_USERNAME=postgres.ueyirclluaselmffkwut
DATABASE_PASSWORD=AtlantisUsta@123

# Supabase Configuration (Para Productos y Autenticacion)
SUPABASE_URL=https://ueyirclluaselmffkwut.supabase.co
SUPABASE_ANON_KEY=TU_ANON_KEY_AQUI
SUPABASE_SERVICE_ROLE_KEY=TU_SERVICE_ROLE_KEY_AQUI
SUPABASE_JWT_SECRET=TU_JWT_SECRET_AQUI

# Nota: Todos los microservicios comparten la misma base de datos
# pero cada uno usa su propio schema:
# - categorias_service
# - productos_service
# - pedidos_service
# - direcciones_service
# - autenticacion_service
# - usuarios_service
# - roles_service
"@

# Lista de ramas de microservicios
$branches = @(
    "QA-Categorias",
    "QA-Productos", 
    "QA-Pedidos",
    "QA-DireccionesEnvio",
    "QA-Autenticacion",
    "QA-Usuarios",
    "QA-Roles"
)

# Guardar la rama actual
$currentBranch = git branch --show-current

Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  Agregando .env a todas las ramas" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

foreach ($branch in $branches) {
    Write-Host "➤ Procesando rama: $branch" -ForegroundColor Yellow
    
    # Cambiar a la rama
    git checkout $branch 2>$null
    
    if ($LASTEXITCODE -eq 0) {
        # Crear el archivo .env
        Set-Content -Path ".env" -Value $envContent -Encoding UTF8
        Write-Host "  ✓ Archivo .env creado" -ForegroundColor Green
        
        # Verificar si .env está en .gitignore y eliminarlo si existe
        if (Test-Path ".gitignore") {
            $gitignoreContent = Get-Content ".gitignore"
            $newGitignoreContent = $gitignoreContent | Where-Object { $_ -notmatch "^\.env$" -and $_ -notmatch "^\.env\s" }
            
            if ($gitignoreContent.Count -ne $newGitignoreContent.Count) {
                Set-Content -Path ".gitignore" -Value $newGitignoreContent -Encoding UTF8
                Write-Host "  ✓ .env removido de .gitignore" -ForegroundColor Green
            }
        }
        
        # Agregar y commitear
        git add .env
        
        if (Test-Path ".gitignore") {
            git add .gitignore
        }
        
        $status = git status --porcelain
        if ($status) {
            git commit -m "feat: Agregar archivo .env con configuraciones de Supabase"
            Write-Host "  ✓ Cambios commiteados" -ForegroundColor Green
        } else {
            Write-Host "  ℹ No hay cambios para commitear" -ForegroundColor Gray
        }
        
        Write-Host ""
    } else {
        Write-Host "  ✗ Error al cambiar a la rama $branch" -ForegroundColor Red
        Write-Host ""
    }
}

# Volver a la rama original
Write-Host "➤ Regresando a la rama: $currentBranch" -ForegroundColor Yellow
git checkout $currentBranch 2>$null

Write-Host ""
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  ✓ Proceso completado" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
