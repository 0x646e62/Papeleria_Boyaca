# Test simple
Write-Host "Iniciando pruebas..." -ForegroundColor Green

# Verificar contenedores
Write-Host "`nVerificando contenedores Docker..." -ForegroundColor Cyan
$containers = docker ps --format "{{.Names}}" | Where-Object { $_ -like "papeleria-*" }
Write-Host "Contenedores encontrados: $($containers.Count)" -ForegroundColor Green

# Test de autenticación
Write-Host "`nProbando login..." -ForegroundColor Cyan

$loginBody = @{
    email = "admin@papeleria.com"
    password = "Admin123!"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:8085/api/auth/login" -Method Post -ContentType "application/json" -Body $loginBody

    Write-Host "Login exitoso!" -ForegroundColor Green
    Write-Host "Token obtenido: $($loginResponse.token.Substring(0,50))..." -ForegroundColor Yellow
} catch {
    Write-Host "Error en login: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`nScript completado." -ForegroundColor Green
Read-Host "Presiona Enter para salir"
