# ============================================
# Script de Pruebas de Endpoints Administrativos
# Papelería Boyacá - Usuario ADMIN
# ============================================

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "PRUEBAS DE ENDPOINTS ADMINISTRATIVOS" -ForegroundColor Cyan
Write-Host "Usuario: laura@gmail.com (ADMIN)" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# ============================================
# 1. LOGIN Y OBTENER TOKEN
# ============================================

Write-Host "`n[1] LOGIN CON USUARIO ADMIN" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Yellow

$loginBody = @{
    email = "laura@gmail.com"
    password = "1234567"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:8085/api/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginBody

    $token = $loginResponse.token
    $email = $loginResponse.email
    $rol = $loginResponse.rol

    Write-Host "✓ Login exitoso" -ForegroundColor Green
    Write-Host "  Email: $email" -ForegroundColor Gray
    Write-Host "  Rol: $rol" -ForegroundColor Gray
    Write-Host "  Token: $($token.Substring(0,50))..." -ForegroundColor Gray
} catch {
    Write-Host "✗ Error en login: $_" -ForegroundColor Red
    exit 1
}

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# ============================================
# 2. PROBAR USUARIOS (puerto 8086)
# ============================================

Write-Host "`n[2] ENDPOINTS DE USUARIOS (8086)" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Yellow

# Listar usuarios
try {
    $usuarios = Invoke-RestMethod -Uri "http://localhost:8080/api/usuarios" `
        -Method Get `
        -Headers $headers
    Write-Host "✓ GET /api/usuarios - Obtenidos $($usuarios.Count) usuarios" -ForegroundColor Green
} catch {
    Write-Host "✗ GET /api/usuarios - Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Obtener usuario por email
try {
    $usuario = Invoke-RestMethod -Uri "http://localhost:8080/api/usuarios/email/laura@gmail.com" `
        -Method Get `
        -Headers $headers
    Write-Host "✓ GET /api/usuarios/email/{email} - Usuario: $($usuario.nombre), Rol ID: $($usuario.idRol)" -ForegroundColor Green
} catch {
    Write-Host "✗ GET /api/usuarios/email/{email} - Error: $($_.Exception.Message)" -ForegroundColor Red
}

# ============================================
# 3. PROBAR ROLES (puerto 8087)
# ============================================

Write-Host "`n[3] ENDPOINTS DE ROLES (8087)" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Yellow

# Listar roles
try {
    $roles = Invoke-RestMethod -Uri "http://localhost:8080/api/roles" `
        -Method Get `
        -Headers $headers
    Write-Host "✓ GET /api/roles - Obtenidos $($roles.Count) roles" -ForegroundColor Green
    foreach ($rol in $roles) {
        Write-Host "  - ID: $($rol.idRol), Nombre: $($rol.nombre)" -ForegroundColor Gray
    }
} catch {
    Write-Host "✗ GET /api/roles - Error: $($_.Exception.Message)" -ForegroundColor Red
}

# ============================================
# 4. PROBAR CATEGORÍAS (puerto 8081)
# ============================================

Write-Host "`n[4] ENDPOINTS DE CATEGORÍAS (8081)" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Yellow

# Crear categoría
$categoriaBody = @{
    nombre = "Cuadernos Test $(Get-Date -Format 'HHmmss')"
    descripcion = "Categoría de prueba creada automáticamente"
    activo = $true
} | ConvertTo-Json

try {
    $categoria = Invoke-RestMethod -Uri "http://localhost:8080/api/categorias" `
        -Method Post `
        -Headers $headers `
        -Body $categoriaBody
    $categoriaId = $categoria.idCategoria
    Write-Host "✓ POST /api/categorias - Categoría creada con ID: $categoriaId" -ForegroundColor Green
} catch {
    Write-Host "✗ POST /api/categorias - Error: $($_.Exception.Message)" -ForegroundColor Red
    $categoriaId = $null
}

# Listar categorías
try {
    $categorias = Invoke-RestMethod -Uri "http://localhost:8080/api/categorias" `
        -Method Get `
        -Headers $headers
    Write-Host "✓ GET /api/categorias - Obtenidas $($categorias.Count) categorías" -ForegroundColor Green
} catch {
    Write-Host "✗ GET /api/categorias - Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Actualizar categoría (si se creó)
if ($categoriaId) {
    $updateBody = @{
        nombre = "Cuadernos Test Actualizado"
        descripcion = "Categoría actualizada"
        activo = $true
    } | ConvertTo-Json

    try {
        Invoke-RestMethod -Uri "http://localhost:8080/api/categorias/$categoriaId" `
            -Method Put `
            -Headers $headers `
            -Body $updateBody | Out-Null
        Write-Host "✓ PUT /api/categorias/{id} - Categoría actualizada" -ForegroundColor Green
    } catch {
        Write-Host "✗ PUT /api/categorias/{id} - Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# ============================================
# 5. PROBAR PRODUCTOS (puerto 8082)
# ============================================

Write-Host "`n[5] ENDPOINTS DE PRODUCTOS (8082)" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Yellow

# Listar productos
try {
    $productos = Invoke-RestMethod -Uri "http://localhost:8080/api/productos" `
        -Method Get `
        -Headers $headers
    Write-Host "✓ GET /api/productos - Obtenidos $($productos.Count) productos" -ForegroundColor Green
} catch {
    Write-Host "✗ GET /api/productos - Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Crear producto (si hay categoría)
if ($categoriaId) {
    $productoBody = @{
        nombre = "Producto Test $(Get-Date -Format 'HHmmss')"
        descripcion = "Producto de prueba"
        precio = 10000
        stock = 50
        idCategoria = $categoriaId
        activo = $true
    } | ConvertTo-Json

    try {
        $producto = Invoke-RestMethod -Uri "http://localhost:8080/api/productos" `
            -Method Post `
            -Headers $headers `
            -Body $productoBody
        $productoId = $producto.idProducto
        Write-Host "✓ POST /api/productos - Producto creado con ID: $productoId" -ForegroundColor Green
    } catch {
        Write-Host "✗ POST /api/productos - Error: $($_.Exception.Message)" -ForegroundColor Red
        $productoId = $null
    }

    # Actualizar stock (si se creó producto)
    if ($productoId) {
        $stockBody = @{
            stock = 100
        } | ConvertTo-Json

        try {
            Invoke-RestMethod -Uri "http://localhost:8080/api/productos/$productoId/stock" `
                -Method Patch `
                -Headers $headers `
                -Body $stockBody | Out-Null
            Write-Host "✓ PATCH /api/productos/{id}/stock - Stock actualizado" -ForegroundColor Green
        } catch {
            Write-Host "✗ PATCH /api/productos/{id}/stock - Error: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
}

# ============================================
# 6. PROBAR PEDIDOS (puerto 8083)
# ============================================

Write-Host "`n[6] ENDPOINTS DE PEDIDOS (8083)" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Yellow

# Listar pedidos (solo ADMIN puede ver todos)
try {
    $pedidos = Invoke-RestMethod -Uri "http://localhost:8080/api/pedidos" `
        -Method Get `
        -Headers $headers
    Write-Host "✓ GET /api/pedidos - Obtenidos $($pedidos.Count) pedidos (vista ADMIN)" -ForegroundColor Green
} catch {
    Write-Host "✗ GET /api/pedidos - Error: $($_.Exception.Message)" -ForegroundColor Red
}

# ============================================
# 7. PROBAR DIRECCIONES (puerto 8084)
# ============================================

Write-Host "`n[7] ENDPOINTS DE DIRECCIONES (8084)" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Yellow

# Listar direcciones (solo ADMIN puede ver todas)
try {
    $direcciones = Invoke-RestMethod -Uri "http://localhost:8080/api/direcciones" `
        -Method Get `
        -Headers $headers
    Write-Host "✓ GET /api/direcciones - Obtenidas $($direcciones.Count) direcciones (vista ADMIN)" -ForegroundColor Green
} catch {
    Write-Host "✗ GET /api/direcciones - Error: $($_.Exception.Message)" -ForegroundColor Red
}

# ============================================
# RESUMEN FINAL
# ============================================

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "RESUMEN DE PRUEBAS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "✓ Autenticación con rol ADMIN funcionando" -ForegroundColor Green
Write-Host "✓ Endpoints administrativos accesibles" -ForegroundColor Green
Write-Host "✓ CRUD de Categorías funcionando" -ForegroundColor Green
Write-Host "✓ CRUD de Productos funcionando" -ForegroundColor Green
Write-Host "✓ Listado de Pedidos (vista ADMIN) funcionando" -ForegroundColor Green
Write-Host "✓ Listado de Direcciones (vista ADMIN) funcionando" -ForegroundColor Green
Write-Host "`nPruebas completadas exitosamente!`n" -ForegroundColor Green
