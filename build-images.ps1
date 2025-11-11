# Script para construir todas las imágenes Docker de los microservicios
# Este script debe ejecutarse desde la raíz del proyecto

Write-Host "🐳 Construyendo imágenes Docker para Papelería Boyacá" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan

# Array de microservicios con sus ramas y puertos
$microservices = @(
    @{Name="api-gateway"; Branch="QA-ApiGateway"; Port="8080"; Dir="src"},
    @{Name="categorias"; Branch="QA-Categorias"; Port="8081"; Dir="src"},
    @{Name="productos"; Branch="QA-Productos"; Port="8082"; Dir="productos"},
    @{Name="pedidos"; Branch="QA-Pedidos"; Port="8083"; Dir="pedidos"},
    @{Name="direccionesenvio"; Branch="QA-DireccionesEnvio"; Port="8084"; Dir="src"},
    @{Name="autenticacion"; Branch="QA-Autenticacion"; Port="8085"; Dir="autenticacion"},
    @{Name="usuarios"; Branch="QA-Usuarios"; Port="8086"; Dir="usuarios"},
    @{Name="roles"; Branch="QA-Roles"; Port="8087"; Dir="roles"},
    @{Name="frontend"; Branch="FrontEnd"; Port="3000"; Dir="frontend"}
)

$currentBranch = git rev-parse --abbrev-ref HEAD
Write-Host "📍 Rama actual: $currentBranch" -ForegroundColor Yellow

foreach ($ms in $microservices) {
    Write-Host "`n🔨 Construyendo: $($ms.Name)" -ForegroundColor Green
    
    # Cambiar a la rama del microservicio
    Write-Host "   Cambiando a rama: $($ms.Branch)" -ForegroundColor Gray
    git checkout $($ms.Branch)
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "   ❌ Error al cambiar a la rama $($ms.Branch)" -ForegroundColor Red
        continue
    }
    
    # Construir la imagen Docker
    $imageName = "papeleria-boyaca/$($ms.Name):latest"
    Write-Host "   Construyendo imagen: $imageName" -ForegroundColor Gray
    
    # Verificar si existe el directorio
    if (-not (Test-Path $($ms.Dir))) {
        Write-Host "   ❌ Error: No existe el directorio $($ms.Dir)" -ForegroundColor Red
        continue
    }
    
    # Construir desde el directorio del microservicio
    Push-Location $($ms.Dir)
    docker build -t $imageName .
    $buildResult = $LASTEXITCODE
    Pop-Location
    
    if ($buildResult -eq 0) {
        Write-Host "   ✅ Imagen construida exitosamente: $imageName" -ForegroundColor Green
    } else {
        Write-Host "   ❌ Error al construir la imagen para $($ms.Name)" -ForegroundColor Red
    }
}

# Volver a la rama original
Write-Host "`n🔄 Regresando a la rama original: $currentBranch" -ForegroundColor Yellow
git checkout $currentBranch

Write-Host "`n📋 Listando imágenes creadas:" -ForegroundColor Cyan
docker images | Select-String "papeleria-boyaca"

Write-Host "`n✨ Proceso completado!" -ForegroundColor Green
