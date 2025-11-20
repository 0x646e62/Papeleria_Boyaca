# Script para reconstruir solo los servicios modificados con fix JWT
$microservices = @(
    @{Name="categorias"; Branch="QA-Categorias"; Dir="Categorias"},
    @{Name="productos"; Branch="QA-Productos"; Dir="productos"},
    @{Name="pedidos"; Branch="QA-Pedidos"; Dir="pedidos"},
    @{Name="direccionesenvio"; Branch="QA-DireccionesEnvio"; Dir="direccionesenvio"},
    @{Name="usuarios"; Branch="QA-Usuarios"; Dir="."},
    @{Name="roles"; Branch="QA-Roles"; Dir="."}
)

$currentBranch = git rev-parse --abbrev-ref HEAD
Write-Host "Rama actual: $currentBranch" -ForegroundColor Yellow

$successCount = 0
$errorCount = 0

foreach ($ms in $microservices) {
    Write-Host "`nConstruyendo: $($ms.Name)" -ForegroundColor Green

    git checkout $($ms.Branch)

    if ($LASTEXITCODE -ne 0) {
        Write-Host "   ERROR: No se pudo cambiar a la rama $($ms.Branch)" -ForegroundColor Red
        $errorCount++
        continue
    }

    $imageName = "papeleria-boyaca/$($ms.Name):latest"

    Push-Location $($ms.Dir)
    docker build --no-cache -t $imageName .
    $buildResult = $LASTEXITCODE
    Pop-Location

    if ($buildResult -eq 0) {
        Write-Host "   OK: Imagen construida: $imageName" -ForegroundColor Green
        $successCount++
    } else {
        Write-Host "   ERROR: Error al construir $($ms.Name)" -ForegroundColor Red
        $errorCount++
    }
}

git checkout $currentBranch

Write-Host "`nProceso completado!" -ForegroundColor Green
Write-Host "   Exitosas: $successCount" -ForegroundColor Green
Write-Host "   Errores: $errorCount" -ForegroundColor Red
