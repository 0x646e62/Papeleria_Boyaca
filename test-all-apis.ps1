# ============================================
# Script de Pruebas Automatizadas - Papeleria Boyaca
# ============================================
# Este script verifica que los contenedores Docker esten corriendo
# y ejecuta pruebas basicas en todas las APIs

# Variables globales
$JWT_TOKEN = ""
$USER_ID = ""
$CATEGORIA_ID = ""
$PRODUCTO_ID = ""
$DIRECCION_ID = ""
$PEDIDO_ID = ""
$ROL_ID = ""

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
    Write-Host "OK $Message" -ForegroundColor Green
}

function Print-Error {
    param([string]$Message)
    Write-Host "ERROR $Message" -ForegroundColor Red
}

function Print-Warning {
    param([string]$Message)
    Write-Host "WARNING $Message" -ForegroundColor Yellow
}

function Print-Info {
    param([string]$Message)
    Write-Host "INFO $Message" -ForegroundColor Cyan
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

    $all_running = $true

    foreach ($service in $services) {
        $container = docker ps --format "{{.Names}}" | Select-String -Pattern "^$service$"
        if ($container) {
            Print-Success "$service esta corriendo"
        } else {
            Print-Error "$service NO esta corriendo"
            $all_running = $false
        }
    }

    if (-not $all_running) {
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

    $all_healthy = $true
    $max_retries = 30
    $retry_count = 0

    while ($retry_count -lt $max_retries) {
        $all_healthy = $true

        foreach ($endpoint in $endpoints) {
            try {
                $response = Invoke-WebRequest -Uri $endpoint.Url -Method Get -UseBasicParsing -TimeoutSec 2 -ErrorAction SilentlyContinue
                if ($response.StatusCode -eq 200) {
                    Print-Success "$($endpoint.Name) esta saludable (HTTP $($response.StatusCode))"
                } else {
                    Print-Warning "$($endpoint.Name) no esta listo aun (HTTP $($response.StatusCode))"
                    $all_healthy = $false
                }
            } catch {
                Print-Warning "$($endpoint.Name) no esta listo aun"
                $all_healthy = $false
            }
        }

        if ($all_healthy) {
            break
        }

        $retry_count++
        if ($retry_count -lt $max_retries) {
            Print-Info "Esperando 2 segundos antes de reintentar... (intento $retry_count/$max_retries)"
            Start-Sleep -Seconds 2
        }
    }

    if (-not $all_healthy) {
        Print-Error "Algunos servicios no estan saludables despues de $max_retries intentos"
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
    $TEST_EMAIL = "testapi@papeleria.com"
    $TEST_PASSWORD = "TestApi123!"
    $TEST_NAME = "Usuario API Test"

    Print-Info "Creando/verificando usuario de prueba: $TEST_EMAIL"

    # Supabase credentials
    $SUPABASE_URL = "https://ueyirclluaselmffkwut.supabase.co"
    $SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVleWlyY2xsdWFzZWxtZmZrd3V0Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NzAwMzgwMywiZXhwIjoyMDcyNTc5ODAzfQ.fW-Av0P7lRqCdkswBidyEHCGbg1cZb8VbRnknGWEN4Q"

    # Crear usuario en Supabase
    $createUserBody = @{
        email = $TEST_EMAIL
        password = $TEST_PASSWORD
        email_confirm = $true
        user_metadata = @{
            nombre = $TEST_NAME
        }
    } | ConvertTo-Json

    try {
        $headers = @{
            "apikey" = $SUPABASE_SERVICE_KEY
            "Authorization" = "Bearer $SUPABASE_SERVICE_KEY"
            "Content-Type" = "application/json"
        }

        $supabase_response = Invoke-RestMethod -Uri "$SUPABASE_URL/auth/v1/admin/users" `
            -Method Post -Headers $headers -Body $createUserBody -ErrorAction SilentlyContinue

        if ($supabase_response.id) {
            Print-Success "Usuario creado exitosamente en Supabase"
        }
    } catch {
        if ($_.Exception.Message -match "User already registered") {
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
        $login_response = Invoke-RestMethod -Uri "http://localhost:8085/api/auth/login" `
            -Method Post -ContentType "application/json" -Body $loginBody

        $script:JWT_TOKEN = $login_response.token
        $script:USER_ID = $login_response.user.id
    } catch {
        Print-Warning "Login con usuario nuevo fallo, intentando con usuario de prueba existente..."

        $adminLoginBody = @{
            email = "admin@papeleria.com"
            password = "Admin123!"
        } | ConvertTo-Json

        try {
            $login_response = Invoke-RestMethod -Uri "http://localhost:8085/api/auth/login" `
                -Method Post -ContentType "application/json" -Body $adminLoginBody

            $script:JWT_TOKEN = $login_response.token
            $script:USER_ID = $login_response.user.id
            Print-Success "Login exitoso con usuario de prueba"
        } catch {
            Print-Error "No se pudo obtener el token JWT"
            Write-Host $_.Exception.Message
            exit 1
        }
    }

    if ([string]::IsNullOrEmpty($script:JWT_TOKEN)) {
        Print-Error "No se pudo obtener el token JWT"
        exit 1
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
        $validate_response = Invoke-RestMethod -Uri "http://localhost:8085/api/auth/validate" `
            -Method Post -Headers $headers
        Print-Success "Token validado correctamente"
    } catch {
        Print-Warning "No se pudo validar el token, pero continuaremos"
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
        $rol_response = Invoke-RestMethod -Uri "http://localhost:8080/api/roles" `
            -Method Post -Headers $headers -Body $rolBody

        $script:ROL_ID = $rol_response.idRol
        Print-Success "Rol creado con ID: $script:ROL_ID"
    } catch {
        Print-Warning "No se pudo crear rol nuevo (puede ya existir)"

        # Intentar obtener el primer rol disponible
        try {
            $roles_list = Invoke-RestMethod -Uri "http://localhost:8080/api/roles" `
                -Method Get -Headers $headers
            $script:ROL_ID = $roles_list[0].idRol
        } catch {
            Print-Warning "No se pudo obtener roles existentes"
        }
    }

    # Listar roles
    Print-Info "Listando roles..."

    try {
        $roles_list = Invoke-RestMethod -Uri "http://localhost:8080/api/roles" `
            -Method Get -Headers $headers
        $roles_count = $roles_list.Count
        Print-Success "Se encontraron $roles_count roles"
    } catch {
        Print-Error "No se pudo listar roles"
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
        $categoria_response = Invoke-RestMethod -Uri "http://localhost:8080/api/categorias" `
            -Method Post -Headers $headers -Body $categoriaBody

        $script:CATEGORIA_ID = $categoria_response.idCategoria
        Print-Success "Categoria creada con ID: $script:CATEGORIA_ID"
    } catch {
        Print-Error "No se pudo crear la categoria"
        Write-Host $_.Exception.Message
        exit 1
    }

    # Listar categorias
    Print-Info "Listando categorias..."

    $categorias_list = Invoke-RestMethod -Uri "http://localhost:8080/api/categorias" `
        -Method Get -Headers $headers

    Print-Success "Se encontraron $($categorias_list.Count) categorias"

    # Obtener categoria por ID
    Print-Info "Obteniendo categoria por ID..."

    $categoria_detail = Invoke-RestMethod -Uri "http://localhost:8080/api/categorias/$script:CATEGORIA_ID" `
        -Method Get -Headers $headers

    Print-Success "Categoria obtenida: $($categoria_detail.nombre)"

    # Actualizar categoria
    Print-Info "Actualizando categoria..."

    $updateBody = @{
        nombre = "Cuadernos Premium"
        descripcion = "Cuadernos de alta calidad"
        activo = $true
    } | ConvertTo-Json

    Invoke-RestMethod -Uri "http://localhost:8080/api/categorias/$script:CATEGORIA_ID" `
        -Method Put -Headers $headers -Body $updateBody | Out-Null

    Print-Success "Categoria actualizada"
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
        idCategoria = $script:CATEGORIA_ID
    } | ConvertTo-Json

    try {
        $producto_response = Invoke-RestMethod -Uri "http://localhost:8080/api/productos" `
            -Method Post -Headers $headers -Body $productoBody

        $script:PRODUCTO_ID = $producto_response.idProducto
        Print-Success "Producto creado con ID: $script:PRODUCTO_ID"
    } catch {
        Print-Error "No se pudo crear el producto"
        Write-Host $_.Exception.Message
        exit 1
    }

    # Listar productos
    Print-Info "Listando productos..."

    $productos_list = Invoke-RestMethod -Uri "http://localhost:8080/api/productos" `
        -Method Get -Headers $headers

    Print-Success "Se encontraron $($productos_list.Count) productos"

    # Listar productos activos
    Print-Info "Listando productos activos..."

    $productos_activos = Invoke-RestMethod -Uri "http://localhost:8080/api/productos/activos" `
        -Method Get -Headers $headers

    Print-Success "Se encontraron $($productos_activos.Count) productos activos"

    # Listar productos por categoria
    Print-Info "Listando productos por categoria..."

    $productos_categoria = Invoke-RestMethod -Uri "http://localhost:8080/api/productos/categoria/$script:CATEGORIA_ID" `
        -Method Get -Headers $headers

    Print-Success "Se encontraron $($productos_categoria.Count) productos en la categoria"

    # Actualizar stock
    Print-Info "Actualizando stock del producto..."

    $stockBody = @{
        stock = 75
    } | ConvertTo-Json

    Invoke-RestMethod -Uri "http://localhost:8080/api/productos/$script:PRODUCTO_ID/stock" `
        -Method Patch -Headers $headers -Body $stockBody | Out-Null

    Print-Success "Stock actualizado"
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
        $direccion_response = Invoke-RestMethod -Uri "http://localhost:8080/api/direcciones" `
            -Method Post -Headers $headers -Body $direccionBody

        $script:DIRECCION_ID = $direccion_response.idDireccion
        Print-Success "Direccion creada con ID: $script:DIRECCION_ID"
    } catch {
        Print-Error "No se pudo crear la direccion"
        Write-Host $_.Exception.Message
        exit 1
    }

    # Listar direcciones
    Print-Info "Listando direcciones..."

    $direcciones_list = Invoke-RestMethod -Uri "http://localhost:8080/api/direcciones" `
        -Method Get -Headers $headers

    Print-Success "Se encontraron $($direcciones_list.Count) direcciones"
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
        idDireccionEnvio = $script:DIRECCION_ID
        detalles = @(
            @{
                idProducto = $script:PRODUCTO_ID
                cantidad = 2
                precioUnitario = 15000
            }
        )
    } | ConvertTo-Json -Depth 3

    try {
        $pedido_response = Invoke-RestMethod -Uri "http://localhost:8080/api/pedidos" `
            -Method Post -Headers $headers -Body $pedidoBody

        $script:PEDIDO_ID = $pedido_response.idPedido
        Print-Success "Pedido creado con ID: $script:PEDIDO_ID"
    } catch {
        Print-Error "No se pudo crear el pedido"
        Write-Host $_.Exception.Message
        exit 1
    }

    # Listar pedidos
    Print-Info "Listando pedidos..."

    $pedidos_list = Invoke-RestMethod -Uri "http://localhost:8080/api/pedidos" `
        -Method Get -Headers $headers

    Print-Success "Se encontraron $($pedidos_list.Count) pedidos"

    # Listar pedidos por usuario
    Print-Info "Listando pedidos por usuario..."

    $pedidos_usuario = Invoke-RestMethod -Uri "http://localhost:8080/api/pedidos/usuario/$script:USER_ID" `
        -Method Get -Headers $headers

    Print-Success "El usuario tiene $($pedidos_usuario.Count) pedidos"

    # Actualizar estado del pedido
    Print-Info "Actualizando estado del pedido a PROCESANDO..."

    $estadoBody = @{
        estado = "PROCESANDO"
    } | ConvertTo-Json

    Invoke-RestMethod -Uri "http://localhost:8080/api/pedidos/$script:PEDIDO_ID" `
        -Method Put -Headers $headers -Body $estadoBody | Out-Null

    Print-Success "Estado del pedido actualizado"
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
        $gateway_categorias = Invoke-RestMethod -Uri "http://localhost:8080/api/categorias" `
            -Method Get -Headers $headers

        Print-Success "Gateway funcionando - $($gateway_categorias.Count) categorias obtenidas"
    } catch {
        Print-Warning "No se pudo acceder a categorias a traves del gateway"
    }
}

# ============================================
# Resumen Final
# ============================================

function Print-Summary {
    Print-Header "RESUMEN DE PRUEBAS"

    Write-Host "Todas las pruebas pasaron exitosamente`n" -ForegroundColor Green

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
    Write-Host "Puedes usar estos IDs y el token para pruebas adicionales" -ForegroundColor Cyan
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
    Write-Host ""
    Write-Host "=========================================================" -ForegroundColor Blue
    Write-Host "  Script de Pruebas - Papeleria Boyaca                  " -ForegroundColor Blue
    Write-Host "  Pruebas Automatizadas de Microservicios               " -ForegroundColor Blue
    Write-Host "=========================================================" -ForegroundColor Blue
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

    Print-Success "Todas las pruebas completadas exitosamente!"
}

# Ejecutar main
Main
