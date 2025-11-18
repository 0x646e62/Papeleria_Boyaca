# Script para construir todas las imagenes Docker de los microservicios
# Este script debe ejecutarse desde la raiz del proyecto

Write-Host "Construyendo imagenes Docker para Papeleria Boyaca" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan

# Array de microservicios con sus ramas y puertos
$microservices = @(
    @{Name="api-gateway"; Branch="QA-ApiGateway"; Port="8080"; Dir="api-gateway"},
    @{Name="categorias"; Branch="QA-Categorias"; Port="8081"; Dir="Categorias"},
    @{Name="productos"; Branch="QA-Productos"; Port="8082"; Dir="productos"},
    @{Name="pedidos"; Branch="QA-Pedidos"; Port="8083"; Dir="pedidos"},
    @{Name="direccionesenvio"; Branch="QA-DireccionesEnvio"; Port="8084"; Dir="direccionesenvio"},
    @{Name="autenticacion"; Branch="QA-Autenticacion"; Port="8085"; Dir="autenticacion"},
    @{Name="usuarios"; Branch="QA-Usuarios"; Port="8086"; Dir="."},
    @{Name="roles"; Branch="QA-Roles"; Port="8087"; Dir="."}
)

$currentBranch = git rev-parse --abbrev-ref HEAD
Write-Host "Rama actual: $currentBranch" -ForegroundColor Yellow

$successCount = 0
$errorCount = 0

foreach ($ms in $microservices) {
    Write-Host "`nConstruyendo: $($ms.Name)" -ForegroundColor Green

    # Cambiar a la rama del microservicio
    Write-Host "   Cambiando a rama: $($ms.Branch)" -ForegroundColor Gray
    git checkout $($ms.Branch)

    if ($LASTEXITCODE -ne 0) {
        Write-Host "   ERROR: No se pudo cambiar a la rama $($ms.Branch)" -ForegroundColor Red
        $errorCount++
        continue
    }

    # Construir la imagen Docker
    $imageName = "papeleria-boyaca/$($ms.Name):latest"
    Write-Host "   Construyendo imagen: $imageName" -ForegroundColor Gray

    # Verificar si existe el directorio
    if (-not (Test-Path $($ms.Dir))) {
        Write-Host "   ERROR: No existe el directorio $($ms.Dir)" -ForegroundColor Red
        $errorCount++
        continue
    }

    # Construir desde el directorio del microservicio
    Push-Location $($ms.Dir)
    docker build --no-cache -t $imageName .
    $buildResult = $LASTEXITCODE
    Pop-Location

    if ($buildResult -eq 0) {
        Write-Host "   OK: Imagen construida exitosamente: $imageName" -ForegroundColor Green
        $successCount++
    } else {
        Write-Host "   ERROR: Error al construir la imagen para $($ms.Name)" -ForegroundColor Red
        $errorCount++
    }
}

# Volver a la rama original
Write-Host "`nRegresando a la rama original: $currentBranch" -ForegroundColor Yellow
git checkout $currentBranch

Write-Host "`nListando imagenes creadas:" -ForegroundColor Cyan
docker images --filter "reference=papeleria-boyaca/*"

Write-Host "`nProceso completado!" -ForegroundColor Green
Write-Host "   Exitosas: $successCount" -ForegroundColor Green
Write-Host "   Errores: $errorCount" -ForegroundColor Red
