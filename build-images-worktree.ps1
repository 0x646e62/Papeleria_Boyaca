# Script para construir todas las imágenes Docker usando Git Worktree
# Este script debe ejecutarse desde la raíz del proyecto

Write-Host "Construyendo imagenes Docker para Papeleria Boyaca (con Git Worktree)" -ForegroundColor Cyan
Write-Host "===============================================================" -ForegroundColor Cyan

# Array de microservicios con sus ramas y estructura real
# Dir: ruta desde la raiz del worktree hasta el directorio con Dockerfile
$microservices = @(
    @{Name="api-gateway"; Branch="QA-ApiGateway"; Port="8080"; Dir="api-gateway"},
    @{Name="categorias"; Branch="QA-Categorias"; Port="8081"; Dir="Categorias"},
    @{Name="productos"; Branch="QA-Productos"; Port="8082"; Dir="productos"},
    @{Name="pedidos"; Branch="QA-Pedidos"; Port="8083"; Dir="pedidos"},
    @{Name="direccionesenvio"; Branch="QA-DireccionesEnvio"; Port="8084"; Dir="direccionesenvio"},
    @{Name="autenticacion"; Branch="QA-Autenticacion"; Port="8085"; Dir="autenticacion"},
    @{Name="usuarios"; Branch="QA-Usuarios"; Port="8086"; Dir="."},
    @{Name="roles"; Branch="QA-Roles"; Port="8087"; Dir="."},
    @{Name="qa-n8n"; Branch="QA-n8n"; Port="8088"; Dir="qa-n8n"}
)

$currentBranch = git rev-parse --abbrev-ref HEAD
Write-Host "Rama actual: $currentBranch" -ForegroundColor Yellow

# Limpiar worktrees anteriores (tanto en git como en filesystem)
Write-Host "Limpiando worktrees anteriores..." -ForegroundColor Yellow

# PRIMERO: Eliminar físicamente el directorio .worktrees (más robusto)
$worktreeDir = ".worktrees"
if (Test-Path $worktreeDir) {
    Write-Host "   Eliminando directorio $worktreeDir..." -ForegroundColor Gray
    # Intentar eliminar, si falla, forzar con robocopy o cmd
    try {
        Remove-Item -Recurse -Force $worktreeDir -ErrorAction Stop
    } catch {
        # Fallback: usar cmd para eliminar de forma más agresiva
        cmd /c "rmdir /s /q `"$worktreeDir`"" 2>&1 | Out-Null
    }
}

# SEGUNDO: Limpiar worktrees registrados en git
Write-Host "   Limpiando registros de git..." -ForegroundColor Gray
git worktree prune 2>&1 | Out-Null

# TERCERO: Crear directorio limpio para worktrees
New-Item -ItemType Directory -Path $worktreeDir -Force | Out-Null

$successCount = 0
$errorCount = 0

foreach ($ms in $microservices) {
    Write-Host "`nConstruyendo: $($ms.Name)" -ForegroundColor Green
    
    # Crear worktree para esta rama
    $worktreePath = Join-Path $worktreeDir $($ms.Name)
    Write-Host "   Creando worktree para rama: $($ms.Branch)" -ForegroundColor Gray
    
    git worktree add $worktreePath $($ms.Branch) 2>&1 | Out-Null
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "   [ERROR] Error al crear worktree para $($ms.Branch)" -ForegroundColor Red
        $errorCount++
        continue
    }

    # Verificar si existe el directorio del microservicio en el worktree
    $buildPath = Join-Path $worktreePath $($ms.Dir)
    if (-not (Test-Path $buildPath)) {
        Write-Host "   [ERROR] Error: No existe el directorio $buildPath" -ForegroundColor Red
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
        Write-Host "   [OK] Imagen construida exitosamente: $imageName" -ForegroundColor Green
        $successCount++
    } else {
        Write-Host "   [ERROR] Error al construir la imagen para $($ms.Name)" -ForegroundColor Red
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
    Write-Host "`nLimpiando directorio de worktrees..." -ForegroundColor Yellow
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

Write-Host "`nListando imagenes creadas:" -ForegroundColor Cyan
docker images | Select-String "papeleria-boyaca"

Write-Host "`nProceso completado!" -ForegroundColor Green
Write-Host "   Exitosas: $successCount" -ForegroundColor Green
Write-Host "   Errores: $errorCount" -ForegroundColor Red
