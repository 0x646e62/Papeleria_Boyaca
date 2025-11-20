Write-Host "Esperando 30 segundos para que los servicios inicien..." -ForegroundColor Yellow
Start-Sleep -Seconds 30

Write-Host "`nProbando login..." -ForegroundColor Cyan
$loginBody = @{
    email = "admin@papeleria.com"
    password = "Admin123!"
} | ConvertTo-Json

try {
    $login = Invoke-RestMethod -Uri "http://localhost:8085/api/auth/login" -Method Post -ContentType "application/json" -Body $loginBody
    Write-Host "Login exitoso! Token obtenido" -ForegroundColor Green
    $token = $login.token
    Write-Host "Token: $($token.Substring(0, 30))..." -ForegroundColor Gray

    Write-Host "`nProbando categorias con el token..." -ForegroundColor Cyan
    $headers = @{
        Authorization = "Bearer $token"
    }
    $categorias = Invoke-RestMethod -Uri "http://localhost:8080/api/categorias" -Headers $headers
    Write-Host "Categorias obtenidas exitosamente! Total: $($categorias.Count)" -ForegroundColor Green

    Write-Host "`nProbando roles con el token..." -ForegroundColor Cyan
    $roles = Invoke-RestMethod -Uri "http://localhost:8080/api/roles" -Headers $headers
    Write-Host "Roles obtenidos exitosamente! Total: $($roles.Count)" -ForegroundColor Green

    Write-Host "`n=== TODAS LAS PRUEBAS PASARON EXITOSAMENTE ===" -ForegroundColor Green
} catch {
    Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        Write-Host "StatusCode: $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Red
    }
    exit 1
}
