Write-Host "Probando contraseñas para laura@gmail.com..." -ForegroundColor Cyan

$passwords = @("123456", "1234567", "12345678")

foreach ($pwd in $passwords) {
    Write-Host "`nProbando: $pwd" -ForegroundColor Yellow
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:8085/api/auth/login" `
            -Method Post `
            -ContentType "application/json" `
            -Body "{`"email`":`"laura@gmail.com`",`"password`":`"$pwd`"}" `
            -ErrorAction Stop

        Write-Host "[OK] Funciona con $pwd!" -ForegroundColor Green
        Write-Host "Email: $($response.email)" -ForegroundColor White
        Write-Host "Rol: $($response.rol)" -ForegroundColor White
        exit 0
    } catch {
        Write-Host "[X] No funciona" -ForegroundColor Red
    }
}

Write-Host "`n[INFO] Ninguna contraseña funciono. Necesitas resetearla." -ForegroundColor Yellow
