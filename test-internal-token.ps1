Write-Host "Testing INTERNAL_TOKEN with usuarios service..." -ForegroundColor Cyan

$headers = @{
    'Authorization' = 'Bearer papeleria-internal-token-12345'
}

try {
    $response = Invoke-RestMethod -Uri 'http://localhost:8086/api/usuarios/email/laura@gmail.com' `
        -Method Get `
        -Headers $headers `
        -ErrorAction Stop

    Write-Host "`n[OK] Request succeeded!" -ForegroundColor Green
    $response | ConvertTo-Json
} catch {
    Write-Host "`n[ERROR] Request failed" -ForegroundColor Red
    Write-Host "Status: $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Red
    Write-Host "Message: $($_.Exception.Message)" -ForegroundColor Red
}
