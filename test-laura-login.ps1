Write-Host "Probando login con laura@gmail.com..." -ForegroundColor Cyan

$loginBody = @{
    email = "laura@gmail.com"
    password = "1234567"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8085/api/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginBody `
        -ErrorAction Stop

    Write-Host "`n[SUCCESS] Login exitoso!" -ForegroundColor Green
    Write-Host "Email: $($response.email)" -ForegroundColor White
    Write-Host "Rol: $($response.rol)" -ForegroundColor White
    Write-Host "Token: $($response.token.Substring(0, 50))..." -ForegroundColor Gray

    if ($response.rol -eq "ADMIN") {
        Write-Host "`n[OK] Rol ADMIN correcto!" -ForegroundColor Green
    } else {
        Write-Host "`n[ERROR] Rol incorrecto. Esperado: ADMIN, Obtenido: $($response.rol)" -ForegroundColor Red
    }

} catch {
    Write-Host "`n[ERROR] Login fallido" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}
