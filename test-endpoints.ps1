# Script de prueba de endpoints - Papeleria Boyaca
# Prueba con usuario ADMIN y CLIENTE

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "  Test de Endpoints - Papeleria  " -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan

$baseUrl = "http://localhost:8080"

# Funcion helper para mostrar resultados
function Test-Endpoint {
    param($Name, $Url, $Headers, $ExpectedSuccess = $true)

    try {
        $response = Invoke-RestMethod -Uri $Url -Headers $Headers -ErrorAction Stop
        $count = if ($response -is [Array]) { $response.Count } else { 1 }

        if ($ExpectedSuccess) {
            Write-Host "  OK - $Name ($count items)" -ForegroundColor Green
        } else {
            Write-Host "  WARN - $Name deberia fallar pero paso" -ForegroundColor Yellow
        }
        return $true
    } catch {
        if (-not $ExpectedSuccess) {
            Write-Host "  OK - $Name bloqueado correctamente" -ForegroundColor Green
        } else {
            Write-Host "  ERROR - $Name ($($_.Exception.Message))" -ForegroundColor Red
        }
        return $false
    }
}

Write-Host "`n----------------------------------------" -ForegroundColor Cyan
Write-Host "PRUEBA 1: Usuario ADMIN" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Cyan

# Login como ADMIN
Write-Host "`nLogin como ADMIN (laura@gmail.com)..." -ForegroundColor Yellow
try {
    $adminLogin = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" -Method Post -ContentType "application/json" -Body '{"email":"laura@gmail.com","password":"1234567"}'
    Write-Host "  Token recibido" -ForegroundColor Green
    Write-Host "  Rol: $($adminLogin.rol)" -ForegroundColor $(if ($adminLogin.rol -eq "ADMIN") { "Green" } else { "Red" })

    $adminHeaders = @{
        "Authorization" = "Bearer $($adminLogin.token)"
    }

    # Probar endpoints con ADMIN
    Write-Host "`nProbando endpoints con ADMIN:" -ForegroundColor Yellow
    Test-Endpoint "Usuarios" "$baseUrl/api/usuarios" $adminHeaders
    Test-Endpoint "Roles" "$baseUrl/api/roles" $adminHeaders
    Test-Endpoint "Categorias" "$baseUrl/api/categorias" $adminHeaders
    Test-Endpoint "Productos" "$baseUrl/api/productos" $adminHeaders
    Test-Endpoint "Pedidos" "$baseUrl/api/pedidos" $adminHeaders
    Test-Endpoint "Direcciones" "$baseUrl/api/direcciones" $adminHeaders

} catch {
    Write-Host "  ERROR en login ADMIN: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n----------------------------------------" -ForegroundColor Cyan
Write-Host "PRUEBA 2: Usuario CLIENTE" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Cyan

# Login como CLIENTE
Write-Host "`nLogin como CLIENTE (vanesa@gmail.com)..." -ForegroundColor Yellow
try {
    $clientLogin = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" -Method Post -ContentType "application/json" -Body '{"email":"vanesa@gmail.com","password":"123456"}'
    Write-Host "  Token recibido" -ForegroundColor Green
    Write-Host "  Rol: $($clientLogin.rol)" -ForegroundColor $(if ($clientLogin.rol -eq "CLIENTE") { "Green" } else { "Red" })

    $clientHeaders = @{
        "Authorization" = "Bearer $($clientLogin.token)"
    }

    # Probar endpoints con CLIENTE
    Write-Host "`nProbando endpoints con CLIENTE:" -ForegroundColor Yellow
    Write-Host "  (Los endpoints de solo-ADMIN deberian bloquearse)" -ForegroundColor Gray

    Test-Endpoint "Usuarios (solo ADMIN)" "$baseUrl/api/usuarios" $clientHeaders $false
    Test-Endpoint "Roles (solo ADMIN)" "$baseUrl/api/roles" $clientHeaders $false
    Test-Endpoint "Categorias" "$baseUrl/api/categorias" $clientHeaders
    Test-Endpoint "Productos" "$baseUrl/api/productos" $clientHeaders
    Test-Endpoint "Pedidos (solo sus pedidos)" "$baseUrl/api/pedidos" $clientHeaders
    Test-Endpoint "Direcciones (sus direcciones)" "$baseUrl/api/direcciones" $clientHeaders

} catch {
    Write-Host "  ERROR en login CLIENTE: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n==================================" -ForegroundColor Cyan
Write-Host "  Pruebas completadas" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
