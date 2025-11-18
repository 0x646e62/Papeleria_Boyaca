# Script para construir todas las imágenes Docker usando Git Worktree
# Este script debe ejecutarse desde la raíz del proyecto

Write-Host "🐳 Construyendo imágenes Docker para Papelería Boyacá (con Git Worktree)" -ForegroundColor Cyan
Write-Host "===============================================================" -ForegroundColor Cyan

# Array de microservicios con sus ramas y estructura real
# Dir: ruta desde la raíz del worktree hasta el directorio con Dockerfile
$microservices = @(
    @{Name="api-gateway"; Branch="QA-ApiGateway"; Port="8080"; Dir="api-gateway"},
    @{Name="categorias"; Branch="QA-Categorias"; Port="8081"; Dir="Categorias"},
    @{Name="productos"; Branch="QA-Productos"; Port="8082"; Dir="productos"},
    @{Name="pedidos"; Branch="QA-Pedidos"; Port="8083"; Dir="pedidos"},
    @{Name="direccionesenvio"; Branch="QA-DireccionesEnvio"; Port="8084"; Dir="direccionesenvio"},
    @{Name="autenticacion"; Branch="QA-Autenticacion"; Port="8085"; Dir="autenticacion"},
    @{Name="usuarios"; Branch="QA-Usuarios"; Port="8086"; Dir="usuarios"},
    @{Name="roles"; Branch="QA-Roles"; Port="8087"; Dir="roles"},
    @{Name="frontend"; Branch="FrontEnd"; Port="3000"; Dir="frontend"}
)

$currentBranch = git rev-parse --abbrev-ref HEAD
Write-Host "📍 Rama actual: $currentBranch" -ForegroundColor Yellow

# Limpiar worktrees anteriores (tanto en git como en filesystem)
Write-Host "🗑️  Limpiando worktrees anteriores..." -ForegroundColor Yellow

# Primero, podar worktrees huérfanos
git worktree prune 2>&1 | Out-Null

# Luego, remover worktrees en .worktrees
$existingWorktrees = git worktree list --porcelain | Select-String "^worktree " | ForEach-Object { $_.ToString().Replace("worktree ", "") }
foreach ($wt in $existingWorktrees) {
    if ($wt -like "*\.worktrees\*") {
        Write-Host "   Removiendo worktree: $wt" -ForegroundColor Gray
        git worktree remove $wt --force 2>&1 | Out-Null
    }
}

# Crear directorio temporal para worktrees
$worktreeDir = ".worktrees"
if (Test-Path $worktreeDir) {
    Remove-Item -Recurse -Force $worktreeDir -ErrorAction SilentlyContinue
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
    
    # Limpiar worktree (con reintentos si falla)
    $retries = 3
    for ($i = 0; $i -lt $retries; $i++) {
        git worktree remove $worktreePath --force 2>&1 | Out-Null
        if ($LASTEXITCODE -eq 0) {
            break
        }
        Start-Sleep -Milliseconds 500
    }
}

# Limpiar directorio de worktrees (con reintentos)
if (Test-Path $worktreeDir) {
    Write-Host "`n🗑️  Limpiando directorio de worktrees..." -ForegroundColor Yellow
    $retries = 3
    for ($i = 0; $i -lt $retries; $i++) {
        try {
            Remove-Item -Recurse -Force $worktreeDir -ErrorAction Stop
            break
        } catch {
            if ($i -lt ($retries - 1)) {
                Start-Sleep -Seconds 1
            }
        }
    }
}

Write-Host "`n📋 Listando imágenes creadas:" -ForegroundColor Cyan
docker images | Select-String "papeleria-boyaca"

Write-Host "`n✨ Proceso completado!" -ForegroundColor Green
Write-Host "   ✅ Exitosas: $successCount" -ForegroundColor Green
Write-Host "   ❌ Errores: $errorCount" -ForegroundColor Red
