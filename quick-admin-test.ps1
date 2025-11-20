# Login
Write-Host "LOGIN..." -ForegroundColor Cyan
$login = Invoke-RestMethod -Uri "http://localhost:8085/api/auth/login" -Method Post -ContentType "application/json" -Body '{"email":"laura@gmail.com","password":"1234567"}'
Write-Host "Rol: $($login.rol)" -ForegroundColor Green
Write-Host "Token: $($login.token.Substring(0,50))...`n" -ForegroundColor Gray

# Crear headers
$headers = @{
    "Authorization" = "Bearer $($login.token)"
}

# Test Usuarios
Write-Host "TEST USUARIOS:" -ForegroundColor Yellow
try {
    $usuarios = Invoke-RestMethod -Uri "http://localhost:8080/api/usuarios" -Headers $headers
    Write-Host "OK - $($usuarios.Count) usuarios" -ForegroundColor Green
} catch {
    Write-Host "ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

# Test Roles
Write-Host "`nTEST ROLES:" -ForegroundColor Yellow
try {
    $roles = Invoke-RestMethod -Uri "http://localhost:8080/api/roles" -Headers $headers
    Write-Host "OK - $($roles.Count) roles" -ForegroundColor Green
} catch {
    Write-Host "ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

# Test Categorias
Write-Host "`nTEST CATEGORIAS:" -ForegroundColor Yellow
try {
    $cats = Invoke-RestMethod -Uri "http://localhost:8080/api/categorias" -Headers $headers
    Write-Host "OK - $($cats.Count) categorias" -ForegroundColor Green
} catch {
    Write-Host "ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

# Test Productos
Write-Host "`nTEST PRODUCTOS:" -ForegroundColor Yellow
try {
    $prods = Invoke-RestMethod -Uri "http://localhost:8080/api/productos" -Headers $headers
    Write-Host "OK - $($prods.Count) productos" -ForegroundColor Green
} catch {
    Write-Host "ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

# Test Pedidos
Write-Host "`nTEST PEDIDOS (solo ADMIN):" -ForegroundColor Yellow
try {
    $pedidos = Invoke-RestMethod -Uri "http://localhost:8080/api/pedidos" -Headers $headers
    Write-Host "OK - $($pedidos.Count) pedidos" -ForegroundColor Green
} catch {
    Write-Host "ERROR - $($_.Exception.Message)" -ForegroundColor Red
}
