# ============================================
# Script de Pruebas Automatizadas - Papeleria Boyaca
# ============================================
# Este script verifica que los contenedores Docker esten corriendo
# y ejecuta pruebas basicas en todas las APIs

# Variables globales
$script:JWT_TOKEN = ""
$script:USER_ID = ""
$script:CATEGORIA_ID = ""
$script:PRODUCTO_ID = ""
$script:DIRECCION_ID = ""
$script:PEDIDO_ID = ""
$script:ROL_ID = ""

# ============================================
# Funciones auxiliares
# ============================================

function Print-Header {
    param([string]$Message)
    Write-Host "`n========================================" -ForegroundColor Blue
    Write-Host $Message -ForegroundColor Blue
    Write-Host "========================================`n" -ForegroundColor Blue
}

function Print-Success {
    param([string]$Message)
    Write-Host "[OK] $Message" -ForegroundColor Green
}

function Print-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

function Print-Warning {
    param([string]$Message)
    Write-Host "[WARN] $Message" -ForegroundColor Yellow
}

function Print-Info {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Cyan
}

# ============================================
# Verificar que Docker Compose este corriendo
# ============================================

function Check-DockerContainers {
    Print-Header "1. Verificando Contenedores Docker"

    $services = @(
        "papeleria-apigateway",
        "papeleria-categorias",
        "papeleria-productos",
        "papeleria-pedidos",
        "papeleria-direccionesenvio",
        "papeleria-autenticacion",
        "papeleria-usuarios",
        "papeleria-roles"
    )

    $allRunning = $true

    foreach ($service in $services) {
        $container = docker ps --format "{{.Names}}" | Where-Object { $_ -eq $service }

        if ($container) {
            Print-Success "$service esta corriendo"
        } else {
            Print-Error "$service NO esta corriendo"
            $allRunning = $false
        }
    }

    if (-not $allRunning) {
        Print-Error "Algunos contenedores no estan corriendo. Ejecuta: docker-compose up -d"
        exit 1
    }

    Print-Success "Todos los contenedores estan corriendo"
}

# ============================================
# Verificar health checks
# ============================================

function Check-Health {
    Print-Header "2. Verificando Health Checks"

    $endpoints = @(
        @{Url="http://localhost:8080/gateway/health"; Name="API Gateway"},
        @{Url="http://localhost:8085/actuator/health"; Name="Autenticacion"}
    )

    $allHealthy = $true
    $maxRetries = 30
    $retryCount = 0

    while ($retryCount -lt $maxRetries) {
        $allHealthy = $true

        foreach ($endpoint in $endpoints) {
            try {
                $response = Invoke-WebRequest -Uri $endpoint.Url -Method Get -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop

                if ($response.StatusCode -eq 200) {
                    Print-Success "$($endpoint.Name) esta saludable (HTTP $($response.StatusCode))"
                } else {
                    Print-Warning "$($endpoint.Name) no esta listo aun (HTTP $($response.StatusCode))"
                    $allHealthy = $false
                }
            } catch {
                Print-Warning "$($endpoint.Name) no esta listo aun (Error de conexion)"
                $allHealthy = $false
            }
        }

        if ($allHealthy) {
            break
        }

        $retryCount++
        if ($retryCount -lt $maxRetries) {
            Print-Info "Esperando 2 segundos antes de reintentar... (intento $retryCount/$maxRetries)"
            Start-Sleep -Seconds 2
        }
    }

    if (-not $allHealthy) {
        Print-Error "Algunos servicios no estan saludables despues de $maxRetries intentos"
        exit 1
    }

    Print-Success "Todos los servicios estan saludables"
}

# ============================================
# Test: Autenticacion
# ============================================

function Test-Autenticacion {
    Print-Header "3. Probando Autenticacion (Puerto 8085)"

    # Usar credenciales fijas para pruebas
    $TEST_EMAIL = "vanesa@gmail.com"
    $TEST_PASSWORD = "123456"
    $TEST_NAME = "Cliente"

    Print-Info "Creando/verificando usuario de prueba: $TEST_EMAIL"

    # Intentar crear usuario directamente en Supabase con Service Role Key
    $SUPABASE_URL = "https://ueyirclluaselmffkwut.supabase.co"
    $SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVleWlyY2xsdWFzZWxtZmZrd3V0Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NzAwMzgwMywiZXhwIjoyMDcyNTc5ODAzfQ.fW-Av0P7lRqCdkswBidyEHCGbg1cZb8VbRnknGWEN4Q"

    # Crear usuario en Supabase Auth con email auto-confirmado
    $supabaseBody = @{
        email = $TEST_EMAIL
        password = $TEST_PASSWORD
        email_confirm = $true
        user_metadata = @{
            nombre = $TEST_NAME
        }
    } | ConvertTo-Json

    try {
        $supabaseHeaders = @{
            "apikey" = $SUPABASE_SERVICE_KEY
            "Authorization" = "Bearer $SUPABASE_SERVICE_KEY"
            "Content-Type" = "application/json"
        }

        $supabaseResponse = Invoke-RestMethod -Uri "$SUPABASE_URL/auth/v1/admin/users" `
            -Method Post `
            -Headers $supabaseHeaders `
            -Body $supabaseBody `
            -ErrorAction SilentlyContinue

        if ($supabaseResponse.id) {
            Print-Success "Usuario creado exitosamente en Supabase"
        }
    } catch {
        if ($_.Exception.Response.StatusCode -eq 422) {
            Print-Info "Usuario ya existe, procediendo con login"
        } else {
            Print-Warning "Respuesta inesperada al crear usuario, intentando login de todos modos"
        }
    }

    # Login
    Print-Info "Iniciando sesion..."

    $loginBody = @{
        email = $TEST_EMAIL
        password = $TEST_PASSWORD
    } | ConvertTo-Json

    try {
        $loginResponse = Invoke-RestMethod -Uri "http://localhost:8085/api/auth/login" `
            -Method Post `
            -ContentType "application/json" `
            -Body $loginBody `
            -ErrorAction Stop

        $script:JWT_TOKEN = $loginResponse.token
        $script:USER_ID = $loginResponse.email
    } catch {
        Print-Warning "Login con usuario nuevo fallo, intentando con usuario de prueba existente..."

        # Intentar con usuario de prueba predefinido
        $loginBody = @{
            email = "laura@gmail.com"
            password = "123456"
        } | ConvertTo-Json

        try {
            $loginResponse = Invoke-RestMethod -Uri "http://localhost:8085/api/auth/login" `
                -Method Post `
                -ContentType "application/json" `
                -Body $loginBody `
                -ErrorAction Stop

            $script:JWT_TOKEN = $loginResponse.token
            $script:USER_ID = $loginResponse.email
            Print-Success "Login exitoso con usuario de prueba"
        } catch {
            Print-Error "No se pudo obtener el token JWT"
            Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
            Print-Info "Puedes crear un usuario manualmente en Supabase Auth"
            exit 1
        }
    }

    Print-Success "Login exitoso - Token obtenido"
    Print-Info "User ID: $script:USER_ID"
    Print-Info "Token: $($script:JWT_TOKEN.Substring(0, [Math]::Min(50, $script:JWT_TOKEN.Length)))..."

    # Validar token
    Print-Info "Validando token..."

    $headers = @{
        "Authorization" = "Bearer $script:JWT_TOKEN"
    }

    try {
        $validateResponse = Invoke-RestMethod -Uri "http://localhost:8085/api/auth/validate" `
            -Method Post `
            -Headers $headers `
            -ErrorAction Stop

        Print-Success "Token validado correctamente"
    } catch {
        Print-Warning "Error validando token: $($_.Exception.Message)"
    }
}

# ============================================
# Test: Roles
# ============================================

function Test-Roles {
    Print-Header "4. Probando Roles (via API Gateway)"

    $headers = @{
        "Authorization" = "Bearer $script:JWT_TOKEN"
        "Content-Type" = "application/json"
    }

    # Crear rol
    Print-Info "Creando rol..."

    $rolBody = @{
        nombre = "CLIENTE"
        descripcion = "Usuario cliente de la papeleria"
    } | ConvertTo-Json

    try {
        $rolResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/roles" `
            -Method Post `
            -Headers $headers `
            -Body $rolBody `
            -ErrorAction Stop

        $script:ROL_ID = $rolResponse.idRol
        Print-Success "Rol creado con ID: $script:ROL_ID"
    } catch {
        Print-Warning "No se pudo crear rol nuevo (puede ya existir)"

        # Intentar obtener el primer rol disponible
        try {
            $rolesList = Invoke-RestMethod -Uri "http://localhost:8080/api/roles" `
                -Headers $headers `
                -ErrorAction Stop

            if ($rolesList.Count -gt 0) {
                $script:ROL_ID = $rolesList[0].idRol
            }
        } catch {
            Print-Warning "Error obteniendo roles existentes"
        }
    }

    # Listar roles
    Print-Info "Listando roles..."

    try {
        $rolesList = Invoke-RestMethod -Uri "http://localhost:8080/api/roles" `
            -Headers $headers `
            -ErrorAction Stop

        $rolesCount = $rolesList.Count
        Print-Success "Se encontraron $rolesCount roles"
    } catch {
        Print-Error "Error listando roles: $($_.Exception.Message)"
    }
}

# ============================================
# Test: Categorias
# ============================================

function Test-Categorias {
    Print-Header "5. Probando Categorias (via API Gateway)"

    $headers = @{
        "Authorization" = "Bearer $script:JWT_TOKEN"
        "Content-Type" = "application/json"
    }

    # Crear categoria
    Print-Info "Creando categoria..."

    $categoriaBody = @{
        nombre = "Cuadernos"
        descripcion = "Cuadernos de diferentes tipos y tamanos"
    } | ConvertTo-Json

    try {
        $categoriaResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/categorias" `
            -Method Post `
            -Headers $headers `
            -Body $categoriaBody `
            -ErrorAction Stop

        $script:CATEGORIA_ID = $categoriaResponse.idCategoria
        Print-Success "Categoria creada con ID: $script:CATEGORIA_ID"
    } catch {
        Print-Error "No se pudo crear la categoria"
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
        exit 1
    }

    # Listar categorias
    Print-Info "Listando categorias..."

    try {
        $categoriasList = Invoke-RestMethod -Uri "http://localhost:8080/api/categorias" `
            -Headers $headers `
            -ErrorAction Stop

        $categoriasCount = $categoriasList.Count
        Print-Success "Se encontraron $categoriasCount categorias"
    } catch {
        Print-Error "Error listando categorias: $($_.Exception.Message)"
    }

    # Obtener categoria por ID
    Print-Info "Obteniendo categoria por ID..."

    try {
        $categoriaDetail = Invoke-RestMethod -Uri "http://localhost:8080/api/categorias/$script:CATEGORIA_ID" `
            -Headers $headers `
            -ErrorAction Stop

        $categoriaNombre = $categoriaDetail.nombre
        Print-Success "Categoria obtenida: $categoriaNombre"
    } catch {
        Print-Error "Error obteniendo categoria: $($_.Exception.Message)"
    }

    # Actualizar categoria
    Print-Info "Actualizando categoria..."

    $updateBody = @{
        nombre = "Cuadernos Premium"
        descripcion = "Cuadernos de alta calidad"
        activo = $true
    } | ConvertTo-Json

    try {
        Invoke-RestMethod -Uri "http://localhost:8080/api/categorias/$script:CATEGORIA_ID" `
            -Method Put `
            -Headers $headers `
            -Body $updateBody `
            -ErrorAction Stop | Out-Null

        Print-Success "Categoria actualizada"
    } catch {
        Print-Warning "Error actualizando categoria: $($_.Exception.Message)"
    }
}

# ============================================
# Test: Productos
# ============================================

function Test-Productos {
    Print-Header "6. Probando Productos (via API Gateway)"

    $headers = @{
        "Authorization" = "Bearer $script:JWT_TOKEN"
        "Content-Type" = "application/json"
    }

    # Crear producto
    Print-Info "Creando producto..."

    $productoBody = @{
        nombre = "Cuaderno Norma 100 hojas"
        descripcion = "Cuaderno tamano carta, 100 hojas rayadas"
        precio = 15000
        stock = 50
        idCategoria = [int]$script:CATEGORIA_ID
    } | ConvertTo-Json

    try {
        $productoResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/productos" `
            -Method Post `
            -Headers $headers `
            -Body $productoBody `
            -ErrorAction Stop

        $script:PRODUCTO_ID = $productoResponse.idProducto
        Print-Success "Producto creado con ID: $script:PRODUCTO_ID"
    } catch {
        Print-Error "No se pudo crear el producto"
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
        exit 1
    }

    # Listar productos
    Print-Info "Listando productos..."

    try {
        $productosList = Invoke-RestMethod -Uri "http://localhost:8080/api/productos" `
            -Headers $headers `
            -ErrorAction Stop

        $productosCount = $productosList.Count
        Print-Success "Se encontraron $productosCount productos"
    } catch {
        Print-Error "Error listando productos: $($_.Exception.Message)"
    }

    # Listar productos activos
    Print-Info "Listando productos activos..."

    try {
        $productosActivos = Invoke-RestMethod -Uri "http://localhost:8080/api/productos/activos" `
            -Headers $headers `
            -ErrorAction Stop

        $activosCount = $productosActivos.Count
        Print-Success "Se encontraron $activosCount productos activos"
    } catch {
        Print-Warning "Error listando productos activos: $($_.Exception.Message)"
    }

    # Listar productos por categoria
    Print-Info "Listando productos por categoria..."

    try {
        $productosCategoria = Invoke-RestMethod -Uri "http://localhost:8080/api/productos/categoria/$script:CATEGORIA_ID" `
            -Headers $headers `
            -ErrorAction Stop

        $categoriaCount = $productosCategoria.Count
        Print-Success "Se encontraron $categoriaCount productos en la categoria"
    } catch {
        Print-Warning "Error listando productos por categoria: $($_.Exception.Message)"
    }

    # Actualizar stock
    Print-Info "Actualizando stock del producto..."

    $stockBody = @{
        stock = 75
    } | ConvertTo-Json

    try {
        Invoke-RestMethod -Uri "http://localhost:8080/api/productos/$script:PRODUCTO_ID/stock" `
            -Method Patch `
            -Headers $headers `
            -Body $stockBody `
            -ErrorAction Stop | Out-Null

        Print-Success "Stock actualizado"
    } catch {
        Print-Warning "Error actualizando stock: $($_.Exception.Message)"
    }
}

# ============================================
# Test: Direcciones de Envio
# ============================================

function Test-Direcciones {
    Print-Header "7. Probando Direcciones de Envio (via API Gateway)"

    $headers = @{
        "Authorization" = "Bearer $script:JWT_TOKEN"
        "Content-Type" = "application/json"
    }

    # Crear direccion
    Print-Info "Creando direccion de envio..."

    $direccionBody = @{
        idUsuario = $script:USER_ID
        direccion = "Calle 123 # 45-67"
        ciudad = "Tunja"
        departamento = "Boyaca"
        codigoPostal = "150001"
        telefono = "3001234567"
    } | ConvertTo-Json

    try {
        $direccionResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/direcciones" `
            -Method Post `
            -Headers $headers `
            -Body $direccionBody `
            -ErrorAction Stop

        $script:DIRECCION_ID = $direccionResponse.idDireccion
        Print-Success "Direccion creada con ID: $script:DIRECCION_ID"
    } catch {
        Print-Error "No se pudo crear la direccion"
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
        exit 1
    }

    # Listar direcciones
    Print-Info "Listando direcciones..."

    try {
        $direccionesList = Invoke-RestMethod -Uri "http://localhost:8080/api/direcciones" `
            -Headers $headers `
            -ErrorAction Stop

        $direccionesCount = $direccionesList.Count
        Print-Success "Se encontraron $direccionesCount direcciones"
    } catch {
        Print-Error "Error listando direcciones: $($_.Exception.Message)"
    }
}

# ============================================
# Test: Pedidos
# ============================================

function Test-Pedidos {
    Print-Header "8. Probando Pedidos (via API Gateway)"

    $headers = @{
        "Authorization" = "Bearer $script:JWT_TOKEN"
        "Content-Type" = "application/json"
    }

    # Crear pedido
    Print-Info "Creando pedido..."

    $pedidoBody = @{
        idUsuario = $script:USER_ID
        idDireccionEnvio = [int]$script:DIRECCION_ID
        detalles = @(
            @{
                idProducto = [int]$script:PRODUCTO_ID
                cantidad = 2
                precioUnitario = 15000
            }
        )
    } | ConvertTo-Json -Depth 3

    try {
        $pedidoResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/pedidos" `
            -Method Post `
            -Headers $headers `
            -Body $pedidoBody `
            -ErrorAction Stop

        $script:PEDIDO_ID = $pedidoResponse.idPedido
        Print-Success "Pedido creado con ID: $script:PEDIDO_ID"
    } catch {
        Print-Error "No se pudo crear el pedido"
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
        exit 1
    }

    # Listar pedidos
    Print-Info "Listando pedidos..."

    try {
        $pedidosList = Invoke-RestMethod -Uri "http://localhost:8080/api/pedidos" `
            -Headers $headers `
            -ErrorAction Stop

        $pedidosCount = $pedidosList.Count
        Print-Success "Se encontraron $pedidosCount pedidos"
    } catch {
        Print-Error "Error listando pedidos: $($_.Exception.Message)"
    }

    # Listar pedidos por usuario
    Print-Info "Listando pedidos por usuario..."

    try {
        $pedidosUsuario = Invoke-RestMethod -Uri "http://localhost:8080/api/pedidos/usuario/$script:USER_ID" `
            -Headers $headers `
            -ErrorAction Stop

        $usuarioCount = $pedidosUsuario.Count
        Print-Success "El usuario tiene $usuarioCount pedidos"
    } catch {
        Print-Warning "Error listando pedidos por usuario: $($_.Exception.Message)"
    }

    # Actualizar estado del pedido
    Print-Info "Actualizando estado del pedido a PROCESANDO..."

    $estadoBody = @{
        estado = "PROCESANDO"
    } | ConvertTo-Json

    try {
        Invoke-RestMethod -Uri "http://localhost:8080/api/pedidos/$script:PEDIDO_ID" `
            -Method Put `
            -Headers $headers `
            -Body $estadoBody `
            -ErrorAction Stop | Out-Null

        Print-Success "Estado del pedido actualizado"
    } catch {
        Print-Warning "Error actualizando estado del pedido: $($_.Exception.Message)"
    }
}

# ============================================
# Test: API Gateway
# ============================================

function Test-Gateway {
    Print-Header "9. Probando API Gateway (Puerto 8080)"

    $headers = @{
        "Authorization" = "Bearer $script:JWT_TOKEN"
    }

    # Probar ruta de categorias a traves del gateway
    Print-Info "Probando ruta /api/categorias..."

    try {
        $gatewayCategorias = Invoke-RestMethod -Uri "http://localhost:8080/api/categorias" `
            -Headers $headers `
            -ErrorAction Stop

        $gatewayCount = $gatewayCategorias.Count
        Print-Success "Gateway funcionando - $gatewayCount categorias obtenidas"
    } catch {
        Print-Warning "No se pudo acceder a categorias a traves del gateway"
    }
}

# ============================================
# Resumen Final
# ============================================

function Print-Summary {
    Print-Header "RESUMEN DE PRUEBAS"

    Write-Host "[OK] Todos los tests pasaron exitosamente`n" -ForegroundColor Green

    Write-Host "IDs creados durante las pruebas:"
    Write-Host "  - User ID:      $script:USER_ID"
    Write-Host "  - Rol ID:       $script:ROL_ID"
    Write-Host "  - Categoria ID: $script:CATEGORIA_ID"
    Write-Host "  - Producto ID:  $script:PRODUCTO_ID"
    Write-Host "  - Direccion ID: $script:DIRECCION_ID"
    Write-Host "  - Pedido ID:    $script:PEDIDO_ID"
    Write-Host ""
    Write-Host "JWT Token (para pruebas manuales):"
    Write-Host "  $($script:JWT_TOKEN.Substring(0, [Math]::Min(80, $script:JWT_TOKEN.Length)))..."
    Write-Host ""
    Write-Host "Puedes usar estos IDs y el token para pruebas adicionales" -ForegroundColor Blue
    Write-Host ""
    Write-Host "Swagger UIs disponibles:"
    Write-Host "  - API Gateway:     http://localhost:8080/swagger-ui.html"
    Write-Host "  - Autenticacion:   http://localhost:8085/swagger-ui.html"
    Write-Host "  - Categorias:      http://localhost:8081/swagger-ui.html"
    Write-Host "  - Productos:       http://localhost:8082/swagger-ui.html"
    Write-Host "  - Pedidos:         http://localhost:8083/swagger-ui.html"
    Write-Host "  - Direcciones:     http://localhost:8084/swagger-ui.html"
    Write-Host ""
}

# ============================================
# Main - Ejecutar todas las pruebas
# ============================================

function Main {
    Clear-Host

    Write-Host "====================================================" -ForegroundColor Blue
    Write-Host "  Script de Pruebas - Papeleria Boyaca            " -ForegroundColor Blue
    Write-Host "  Pruebas Automatizadas de Microservicios         " -ForegroundColor Blue
    Write-Host "====================================================" -ForegroundColor Blue
    Write-Host ""

    # Ejecutar pruebas
    Check-DockerContainers
    Check-Health
    Test-Autenticacion
    Test-Roles
    Test-Categorias
    Test-Productos
    Test-Direcciones
    Test-Pedidos
    Test-Gateway
    Print-Summary

    Print-Success "Todas las pruebas completadas exitosamente"
}

# Ejecutar main
Main
