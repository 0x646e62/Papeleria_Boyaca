# ============================================
# Build and Test Script - Papeleria Boyaca
# ============================================
# Este script automatiza el proceso completo de:
# 1. Limpieza de Docker cache
# 2. Construccion de imagenes sin cache
# 3. Inicio de contenedores
# 4. Ejecucion de tests automatizados
#
# Uso: .\build-and-test.ps1 [-SkipBuild] [-SkipTests]

param(
    [switch]$SkipBuild,
    [switch]$SkipTests,
    [switch]$CleanDocker
)

# ============================================
# Variables de configuracion
# ============================================

$microservices = @(
    @{Name="api-gateway"; Branch="QA-ApiGateway"; Port="8080"; Dir="api-gateway"},
    @{Name="categorias"; Branch="QA-Categorias"; Port="8081"; Dir="Categorias"},
    @{Name="productos"; Branch="QA-Productos"; Port="8082"; Dir="productos"},
    @{Name="pedidos"; Branch="QA-Pedidos"; Port="8083"; Dir="pedidos"},
    @{Name="direccionesenvio"; Branch="QA-DireccionesEnvio"; Port="8084"; Dir="direccionesenvio"},
    @{Name="autenticacion"; Branch="QA-Autenticacion"; Port="8085"; Dir="autenticacion"},
    @{Name="usuarios"; Branch="QA-Usuarios"; Port="8086"; Dir="."},
    @{Name="roles"; Branch="QA-Roles"; Port="8087"; Dir="."}
)

# Variables globales para tests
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
# Paso 1: Limpiar Docker (opcional)
# ============================================

function Clean-Docker {
    Print-Header "PASO 1: Limpiando Docker"

    Print-Info "Deteniendo contenedores de Papeleria Boyaca..."
    docker-compose down 2>$null

    if ($CleanDocker) {
        Print-Warning "Limpiando TODO el cache de Docker (imagenes, contenedores, volumenes)..."
        Print-Warning "Esto puede tardar varios minutos..."

        docker system prune -af --volumes

        if ($LASTEXITCODE -eq 0) {
            Print-Success "Docker cache limpiado completamente"
        } else {
            Print-Error "Error limpiando Docker cache"
            return $false
        }
    } else {
        Print-Info "Solo deteniendo contenedores (usa -CleanDocker para limpiar cache completo)"
    }

    return $true
}

# ============================================
# Paso 2: Construir imagenes sin cache
# ============================================

function Build-Images {
    Print-Header "PASO 2: Construyendo Imagenes Docker (sin cache)"

    $currentBranch = git rev-parse --abbrev-ref HEAD
    Print-Info "Rama actual: $currentBranch"

    $successCount = 0
    $errorCount = 0

    foreach ($ms in $microservices) {
        Write-Host "`nConstruyendo: $($ms.Name)" -ForegroundColor Green

        # Cambiar a la rama del microservicio
        Print-Info "Cambiando a rama: $($ms.Branch)"
        git checkout $($ms.Branch) 2>$null

        if ($LASTEXITCODE -ne 0) {
            Print-Error "No se pudo cambiar a la rama $($ms.Branch)"
            $errorCount++
            continue
        }

        # Verificar si existe el directorio
        if (-not (Test-Path $($ms.Dir))) {
            Print-Error "No existe el directorio $($ms.Dir)"
            $errorCount++
            continue
        }

        # Construir imagen sin cache
        $imageName = "papeleria-boyaca/$($ms.Name):latest"
        Print-Info "Construyendo: $imageName"

        Push-Location $($ms.Dir)
        docker build --no-cache -t $imageName . 2>&1 | Out-Null
        $buildResult = $LASTEXITCODE
        Pop-Location

        if ($buildResult -eq 0) {
            Print-Success "Imagen construida: $imageName"
            $successCount++
        } else {
            Print-Error "Error al construir $($ms.Name)"
            $errorCount++
        }
    }

    # Volver a la rama original
    Print-Info "Regresando a rama original: $currentBranch"
    git checkout $currentBranch 2>$null

    Write-Host "`nResumen de construccion:" -ForegroundColor Cyan
    Write-Host "  Exitosas: $successCount" -ForegroundColor Green
    Write-Host "  Errores: $errorCount" -ForegroundColor Red

    if ($errorCount -gt 0) {
        Print-Warning "Algunas imagenes fallaron, pero continuando..."
    }

    # Listar imagenes creadas
    Print-Info "Imagenes de Papeleria Boyaca:"
    docker images | Select-String "papeleria-boyaca"

    return $errorCount -eq 0
}

# ============================================
# Paso 3: Iniciar contenedores
# ============================================

function Start-Containers {
    Print-Header "PASO 3: Iniciando Contenedores"

    Print-Info "Ejecutando docker-compose up -d..."
    docker-compose up -d

    if ($LASTEXITCODE -ne 0) {
        Print-Error "Error al iniciar contenedores"
        return $false
    }

    Print-Success "Contenedores iniciados"

    # Esperar a que los servicios esten listos
    Print-Info "Esperando 30 segundos para que los servicios inicien..."
    Start-Sleep -Seconds 30

    return $true
}

# ============================================
# Paso 4: Verificar contenedores
# ============================================

function Check-Containers {
    Print-Header "PASO 4: Verificando Contenedores"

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
        Print-Error "Algunos contenedores no estan corriendo"
        return $false
    }

    Print-Success "Todos los contenedores estan corriendo"
    return $true
}

# ============================================
# Paso 5: Verificar Health Checks
# ============================================

function Check-Health {
    Print-Header "PASO 5: Verificando Health Checks"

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
        return $false
    }

    Print-Success "Todos los servicios estan saludables"
    return $true
}

# ============================================
# Paso 6: Test - Autenticacion
# ============================================

function Test-Autenticacion {
    Print-Header "PASO 6: Probando Autenticacion"

    # Probar con usuario existente laura@gmail.com
    $TEST_EMAIL = "laura@gmail.com"
    $TEST_PASSWORD = "123456"

    Print-Info "Iniciando sesion con: $TEST_EMAIL"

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

        Print-Success "Login exitoso"
        Print-Info "User ID: $script:USER_ID"
        Print-Info "Role: $($loginResponse.role)"
        Print-Info "Token: $($script:JWT_TOKEN.Substring(0, [Math]::Min(50, $script:JWT_TOKEN.Length)))..."

        # Verificar que el rol sea ADMIN
        if ($loginResponse.role -eq "ADMIN") {
            Print-Success "Usuario tiene rol ADMIN correcto"
        } else {
            Print-Warning "Usuario tiene rol $($loginResponse.role) (esperado: ADMIN)"
        }

        return $true
    } catch {
        Print-Error "Error en login: $($_.Exception.Message)"
        return $false
    }
}

# ============================================
# Paso 7: Test - INTERNAL_TOKEN
# ============================================

function Test-InternalToken {
    Print-Header "PASO 7: Probando INTERNAL_TOKEN"

    Print-Info "Probando comunicacion entre autenticacion y usuarios..."

    $headers = @{
        'Authorization' = 'Bearer papeleria-internal-token-12345'
    }

    try {
        $response = Invoke-RestMethod -Uri 'http://localhost:8086/api/usuarios/email/laura@gmail.com' `
            -Method Get `
            -Headers $headers `
            -ErrorAction Stop

        Print-Success "INTERNAL_TOKEN funciona correctamente"
        Print-Info "Respuesta del servicio usuarios: $($response | ConvertTo-Json -Compress)"
        return $true
    } catch {
        Print-Error "INTERNAL_TOKEN fallo: $($_.Exception.Message)"
        Print-Error "Status: $($_.Exception.Response.StatusCode.value__)"
        return $false
    }
}

# ============================================
# Paso 8: Test - APIs basicas
# ============================================

function Test-BasicAPIs {
    Print-Header "PASO 8: Probando APIs Basicas"

    $headers = @{
        "Authorization" = "Bearer $script:JWT_TOKEN"
        "Content-Type" = "application/json"
    }

    # Test Categorias
    Print-Info "Probando API de Categorias..."
    try {
        $categoriasList = Invoke-RestMethod -Uri "http://localhost:8080/api/categorias" `
            -Headers $headers `
            -ErrorAction Stop
        Print-Success "Categorias: $($categoriasList.Count) encontradas"
    } catch {
        Print-Warning "Error en Categorias: $($_.Exception.Message)"
    }

    # Test Productos
    Print-Info "Probando API de Productos..."
    try {
        $productosList = Invoke-RestMethod -Uri "http://localhost:8080/api/productos" `
            -Headers $headers `
            -ErrorAction Stop
        Print-Success "Productos: $($productosList.Count) encontrados"
    } catch {
        Print-Warning "Error en Productos: $($_.Exception.Message)"
    }

    # Test Roles
    Print-Info "Probando API de Roles..."
    try {
        $rolesList = Invoke-RestMethod -Uri "http://localhost:8080/api/roles" `
            -Headers $headers `
            -ErrorAction Stop
        Print-Success "Roles: $($rolesList.Count) encontrados"
    } catch {
        Print-Warning "Error en Roles: $($_.Exception.Message)"
    }

    return $true
}

# ============================================
# Main - Ejecutar proceso completo
# ============================================

function Main {
    Clear-Host

    Write-Host "====================================================" -ForegroundColor Blue
    Write-Host "  Build and Test Script - Papeleria Boyaca        " -ForegroundColor Blue
    Write-Host "  Construccion y Pruebas Automatizadas            " -ForegroundColor Blue
    Write-Host "====================================================" -ForegroundColor Blue
    Write-Host ""

    $startTime = Get-Date

    # Paso 1: Limpiar Docker
    if (-not (Clean-Docker)) {
        Print-Error "Fallo en limpieza de Docker"
        exit 1
    }

    # Paso 2: Construir imagenes
    if (-not $SkipBuild) {
        if (-not (Build-Images)) {
            Print-Warning "Algunas imagenes fallaron, pero continuando..."
        }
    } else {
        Print-Info "Saltando construccion de imagenes (-SkipBuild)"
    }

    # Paso 3: Iniciar contenedores
    if (-not (Start-Containers)) {
        Print-Error "Fallo al iniciar contenedores"
        exit 1
    }

    # Paso 4: Verificar contenedores
    if (-not (Check-Containers)) {
        Print-Error "Fallo verificacion de contenedores"
        exit 1
    }

    # Paso 5: Verificar health checks
    if (-not (Check-Health)) {
        Print-Error "Fallo verificacion de health checks"
        exit 1
    }

    # Ejecutar tests
    if (-not $SkipTests) {
        # Paso 6: Test Autenticacion
        if (-not (Test-Autenticacion)) {
            Print-Error "Fallo test de autenticacion"
            exit 1
        }

        # Paso 7: Test INTERNAL_TOKEN
        if (-not (Test-InternalToken)) {
            Print-Error "Fallo test de INTERNAL_TOKEN"
            exit 1
        }

        # Paso 8: Test APIs basicas
        Test-BasicAPIs
    } else {
        Print-Info "Saltando tests (-SkipTests)"
    }

    $endTime = Get-Date
    $duration = $endTime - $startTime

    Print-Header "RESUMEN FINAL"
    Print-Success "Todos los pasos completados exitosamente"
    Write-Host ""
    Write-Host "Tiempo total: $($duration.TotalMinutes.ToString('0.00')) minutos" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Servicios disponibles:" -ForegroundColor Blue
    Write-Host "  - API Gateway:     http://localhost:8080"
    Write-Host "  - Autenticacion:   http://localhost:8085"
    Write-Host "  - Categorias:      http://localhost:8081"
    Write-Host "  - Productos:       http://localhost:8082"
    Write-Host "  - Pedidos:         http://localhost:8083"
    Write-Host "  - Direcciones:     http://localhost:8084"
    Write-Host "  - Usuarios:        http://localhost:8086"
    Write-Host "  - Roles:           http://localhost:8087"
    Write-Host ""
    Write-Host "Swagger UIs:" -ForegroundColor Blue
    Write-Host "  - http://localhost:8080/swagger-ui.html"
    Write-Host ""
}

# Ejecutar main
Main
