$token = "INTERNAL_SERVICE_TOKEN_SUPER_SECRET_KEY_DO_NOT_SHARE"

Write-Host "Consultando servicio de usuarios para laura@gmail.com..." -ForegroundColor Cyan

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/usuarios/email/laura@gmail.com" `
        -Method Get `
        -Headers @{ "Authorization" = "Bearer $token" } `
        -ErrorAction Stop

    Write-Host "`nRespuesta del servicio:" -ForegroundColor Green
    $response | ConvertTo-Json
    Write-Host "`nid_rol / idRol: $($response.idRol)" -ForegroundColor Yellow

} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}
