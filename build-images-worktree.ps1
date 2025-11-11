# Script para construir todas las imágenes Docker usando Git Worktree
# Este script debe ejecutarse desde la raíz del proyecto

Write-Host "🐳 Construyendo imágenes Docker para Papelería Boyacá (con Git Worktree)" -ForegroundColor Cyan
Write-Host "===============================================================" -ForegroundColor Cyan

# Array de microservicios con sus ramas y puertos
$microservices = @(
    @{Name="api-gateway"; Branch="QA-ApiGateway"; Port="8080"; Dir="src"},
    @{Name="categorias"; Branch="QA-Categorias"; Port="8081"; Dir="src"},
    @{Name="productos"; Branch="QA-Productos"; Port="8082"; Dir="productos"},
    @{Name="pedidos"; Branch="QA-Pedidos"; Port="8083"; Dir="pedidos"},
    @{Name="direccionesenvio"; Branch="QA-DireccionesEnvio"; Port="8084"; Dir="src"},
    @{Name="autenticacion"; Branch="QA-Autenticacion"; Port="8085"; Dir="autenticacion"},
    @{Name="usuarios"; Branch="QA-Usuarios"; Port="8086"; Dir="usuarios"},
    @{Name="roles"; Branch="QA-Roles"; Port="8087"; Dir="roles"}
)

$currentBranch = git rev-parse --abbrev-ref HEAD
Write-Host "📍 Rama actual: $currentBranch" -ForegroundColor Yellow

# Crear directorio temporal para worktrees
$worktreeDir = ".worktrees"
if (Test-Path $worktreeDir) {
    Write-Host "🗑️  Limpiando worktrees anteriores..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force $worktreeDir
}
New-Item -ItemType Directory -Path $worktreeDir | Out-Null

$successCount = 0
$errorCount = 0

foreach ($ms in $microservices) {
    Write-Host "`n🔨 Construyendo: $($ms.Name)" -ForegroundColor Green
    
    # Crear worktree para esta rama
    $worktreePath = Join-Path $worktreeDir $($ms.Name)
    Write-Host "   Creando worktree para rama: $($ms.Branch)" -ForegroundColor Gray
    
    git worktree add $worktreePath $($ms.Branch) 2>&1 | Out-Null
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "   ❌ Error al crear worktree para $($ms.Branch)" -ForegroundColor Red
        $errorCount++
        continue
    }
    
    # Verificar si existe el directorio del microservicio en el worktree
    $buildPath = Join-Path $worktreePath $($ms.Dir)
    if (-not (Test-Path $buildPath)) {
        Write-Host "   ❌ Error: No existe el directorio $buildPath" -ForegroundColor Red
        git worktree remove $worktreePath --force | Out-Null
        $errorCount++
        continue
    }
    
    # Construir la imagen Docker desde el worktree
    $imageName = "papeleria-boyaca/$($ms.Name):latest"
    Write-Host "   Construyendo imagen: $imageName" -ForegroundColor Gray
    
    Push-Location $buildPath
    docker build -t $imageName .
    $buildResult = $LASTEXITCODE
    Pop-Location
    
    if ($buildResult -eq 0) {
        Write-Host "   ✅ Imagen construida exitosamente: $imageName" -ForegroundColor Green
        $successCount++
    } else {
        Write-Host "   ❌ Error al construir la imagen para $($ms.Name)" -ForegroundColor Red
        $errorCount++
    }
    
    # Limpiar worktree
    git worktree remove $worktreePath --force | Out-Null
}

# Limpiar directorio de worktrees
if (Test-Path $worktreeDir) {
    Remove-Item -Recurse -Force $worktreeDir
}

Write-Host "`n📋 Listando imágenes creadas:" -ForegroundColor Cyan
docker images | Select-String "papeleria-boyaca"

Write-Host "`n✨ Proceso completado!" -ForegroundColor Green
Write-Host "   ✅ Exitosas: $successCount" -ForegroundColor Green
Write-Host "   ❌ Errores: $errorCount" -ForegroundColor Red
