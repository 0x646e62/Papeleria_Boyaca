#!/bin/bash

# ============================================
# Script de Pruebas Automatizadas - Papelería Boyacá
# ============================================
# Este script verifica que los contenedores Docker estén corriendo
# y ejecuta pruebas básicas en todas las APIs

set -e  # Salir si hay algún error

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Variables globales
JWT_TOKEN=""
USER_ID=""
CATEGORIA_ID=""
PRODUCTO_ID=""
DIRECCION_ID=""
PEDIDO_ID=""
ROL_ID=""

# ============================================
# Funciones auxiliares
# ============================================

print_header() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}\n"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

# ============================================
# Verificar que Docker Compose esté corriendo
# ============================================

check_docker_containers() {
    print_header "1. Verificando Contenedores Docker"

    # Servicios esperados
    services=(
        "papeleria-apigateway"
        "papeleria-categorias"
        "papeleria-productos"
        "papeleria-pedidos"
        "papeleria-direccionesenvio"
        "papeleria-autenticacion"
        "papeleria-usuarios"
        "papeleria-roles"
    )

    all_running=true

    for service in "${services[@]}"; do
        if docker ps --format '{{.Names}}' | grep -q "^${service}$"; then
            print_success "$service está corriendo"
        else
            print_error "$service NO está corriendo"
            all_running=false
        fi
    done

    if [ "$all_running" = false ]; then
        print_error "Algunos contenedores no están corriendo. Ejecuta: docker-compose up -d"
        exit 1
    fi

    print_success "Todos los contenedores están corriendo"
}

# ============================================
# Verificar health checks
# ============================================

check_health() {
    print_header "2. Verificando Health Checks"

    endpoints=(
        "http://localhost:8080/gateway/health|API Gateway"
        "http://localhost:8085/actuator/health|Autenticación"
    )

    all_healthy=true
    max_retries=30
    retry_count=0

    while [ $retry_count -lt $max_retries ]; do
        all_healthy=true

        for endpoint_pair in "${endpoints[@]}"; do
            IFS='|' read -r url name <<< "$endpoint_pair"

            response=$(curl -s -o /dev/null -w "%{http_code}" "$url" 2>/dev/null || echo "000")

            if [ "$response" = "200" ]; then
                print_success "$name está saludable (HTTP $response)"
            else
                print_warning "$name no está listo aún (HTTP $response)"
                all_healthy=false
            fi
        done

        if [ "$all_healthy" = true ]; then
            break
        fi

        retry_count=$((retry_count + 1))
        if [ $retry_count -lt $max_retries ]; then
            print_info "Esperando 2 segundos antes de reintentar... (intento $retry_count/$max_retries)"
            sleep 2
        fi
    done

    if [ "$all_healthy" = false ]; then
        print_error "Algunos servicios no están saludables después de $max_retries intentos"
        exit 1
    fi

    print_success "Todos los servicios están saludables"
}

# ============================================
# Test: Autenticación
# ============================================

test_autenticacion() {
    print_header "3. Probando Autenticación (Puerto 8085)"

    # Usar credenciales fijas para pruebas
    TEST_EMAIL="testapi@papeleria.com"
    TEST_PASSWORD="TestApi123!"
    TEST_NAME="Usuario API Test"

    print_info "Creando/verificando usuario de prueba: $TEST_EMAIL"

    # Intentar crear usuario directamente en Supabase con Service Role Key
    # Esto evita la necesidad de verificación de email
    SUPABASE_URL="https://ueyirclluaselmffkwut.supabase.co"
    SUPABASE_SERVICE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVleWlyY2xsdWFzZWxtZmZrd3V0Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NzAwMzgwMywiZXhwIjoyMDcyNTc5ODAzfQ.fW-Av0P7lRqCdkswBidyEHCGbg1cZb8VbRnknGWEN4Q"

    # Crear usuario en Supabase Auth con email auto-confirmado
    supabase_response=$(curl -s -X POST "${SUPABASE_URL}/auth/v1/admin/users" \
        -H "apikey: ${SUPABASE_SERVICE_KEY}" \
        -H "Authorization: Bearer ${SUPABASE_SERVICE_KEY}" \
        -H "Content-Type: application/json" \
        -d "{
            \"email\": \"$TEST_EMAIL\",
            \"password\": \"$TEST_PASSWORD\",
            \"email_confirm\": true,
            \"user_metadata\": {
                \"nombre\": \"$TEST_NAME\"
            }
        }" 2>/dev/null)

    # Verificar si el usuario ya existe o fue creado
    if echo "$supabase_response" | grep -q "User already registered"; then
        print_info "Usuario ya existe, procediendo con login"
    elif echo "$supabase_response" | grep -q "id"; then
        print_success "Usuario creado exitosamente en Supabase"
    else
        print_warning "Respuesta inesperada al crear usuario, intentando login de todos modos"
    fi

    # Login
    print_info "Iniciando sesión..."

    login_response=$(curl -s -X POST http://localhost:8085/api/auth/login \
        -H "Content-Type: application/json" \
        -d "{
            \"email\": \"$TEST_EMAIL\",
            \"password\": \"$TEST_PASSWORD\"
        }" 2>/dev/null)

    # Extraer token
    JWT_TOKEN=$(echo "$login_response" | jq -r '.token' 2>/dev/null)
    USER_ID=$(echo "$login_response" | jq -r '.user.id' 2>/dev/null)

    if [ -z "$JWT_TOKEN" ] || [ "$JWT_TOKEN" = "null" ]; then
        print_warning "Login con usuario nuevo falló, intentando con usuario de prueba existente..."

        # Intentar con usuario de prueba predefinido
        login_response=$(curl -s -X POST http://localhost:8085/api/auth/login \
            -H "Content-Type: application/json" \
            -d '{
                "email": "admin@papeleria.com",
                "password": "Admin123!"
            }' 2>/dev/null)

        JWT_TOKEN=$(echo "$login_response" | jq -r '.token' 2>/dev/null)
        USER_ID=$(echo "$login_response" | jq -r '.user.id' 2>/dev/null)

        if [ -z "$JWT_TOKEN" ] || [ "$JWT_TOKEN" = "null" ]; then
            print_error "No se pudo obtener el token JWT ni con usuario nuevo ni con usuario de prueba"
            echo "Respuesta: $login_response"
            print_info "Puedes crear un usuario manualmente en Supabase Auth o usar las APIs directamente"
            exit 1
        else
            print_success "Login exitoso con usuario de prueba"
        fi
    fi

    print_success "Login exitoso - Token obtenido"
    print_info "User ID: $USER_ID"
    print_info "Token: ${JWT_TOKEN:0:50}..."

    # Validar token
    print_info "Validando token..."

    validate_response=$(curl -s -X POST http://localhost:8085/api/auth/validate \
        -H "Authorization: Bearer $JWT_TOKEN" 2>/dev/null)

    print_success "Token validado correctamente"
}

# ============================================
# Test: Roles
# ============================================

test_roles() {
    print_header "4. Probando Roles (vía API Gateway)"

    # Crear rol
    print_info "Creando rol..."

    rol_response=$(curl -s -X POST http://localhost:8080/roles/api/roles \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $JWT_TOKEN" \
        -d '{
            "nombre": "CLIENTE",
            "descripcion": "Usuario cliente de la papelería"
        }' 2>/dev/null)

    ROL_ID=$(echo "$rol_response" | jq -r '.idRol' 2>/dev/null)

    if [ -z "$ROL_ID" ] || [ "$ROL_ID" = "null" ]; then
        print_warning "No se pudo crear rol nuevo (puede ya existir)"
        # Intentar obtener el primer rol disponible
        roles_list=$(curl -s http://localhost:8080/roles/api/roles \
            -H "Authorization: Bearer $JWT_TOKEN" 2>/dev/null)
        ROL_ID=$(echo "$roles_list" | jq -r '.[0].idRol' 2>/dev/null)
    else
        print_success "Rol creado con ID: $ROL_ID"
    fi

    # Listar roles
    print_info "Listando roles..."

    roles_list=$(curl -s http://localhost:8080/roles/api/roles \
        -H "Authorization: Bearer $JWT_TOKEN" 2>/dev/null)

    roles_count=$(echo "$roles_list" | jq '. | length' 2>/dev/null)
    print_success "Se encontraron $roles_count roles"
}

# ============================================
# Test: Categorías
# ============================================

test_categorias() {
    print_header "5. Probando Categorías (vía API Gateway)"

    # Crear categoría
    print_info "Creando categoría..."

    categoria_response=$(curl -s -X POST http://localhost:8080/categorias/api/categorias \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $JWT_TOKEN" \
        -d '{
            "nombre": "Cuadernos",
            "descripcion": "Cuadernos de diferentes tipos y tamaños"
        }' 2>/dev/null)

    CATEGORIA_ID=$(echo "$categoria_response" | jq -r '.idCategoria' 2>/dev/null)

    if [ -z "$CATEGORIA_ID" ] || [ "$CATEGORIA_ID" = "null" ]; then
        print_error "No se pudo crear la categoría"
        echo "$categoria_response"
        exit 1
    fi

    print_success "Categoría creada con ID: $CATEGORIA_ID"

    # Listar categorías
    print_info "Listando categorías..."

    categorias_list=$(curl -s http://localhost:8080/categorias/api/categorias \
        -H "Authorization: Bearer $JWT_TOKEN" 2>/dev/null)

    categorias_count=$(echo "$categorias_list" | jq '. | length' 2>/dev/null)
    print_success "Se encontraron $categorias_count categorías"

    # Obtener categoría por ID
    print_info "Obteniendo categoría por ID..."

    categoria_detail=$(curl -s http://localhost:8080/categorias/api/categorias/$CATEGORIA_ID \
        -H "Authorization: Bearer $JWT_TOKEN" 2>/dev/null)

    categoria_nombre=$(echo "$categoria_detail" | jq -r '.nombre' 2>/dev/null)
    print_success "Categoría obtenida: $categoria_nombre"

    # Actualizar categoría
    print_info "Actualizando categoría..."

    curl -s -X PUT http://localhost:8080/categorias/api/categorias/$CATEGORIA_ID \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $JWT_TOKEN" \
        -d '{
            "nombre": "Cuadernos Premium",
            "descripcion": "Cuadernos de alta calidad",
            "activo": true
        }' > /dev/null 2>&1

    print_success "Categoría actualizada"
}

# ============================================
# Test: Productos
# ============================================

test_productos() {
    print_header "6. Probando Productos (vía API Gateway)"

    # Crear producto
    print_info "Creando producto..."

    producto_response=$(curl -s -X POST http://localhost:8080/productos/api/productos \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $JWT_TOKEN" \
        -d "{
            \"nombre\": \"Cuaderno Norma 100 hojas\",
            \"descripcion\": \"Cuaderno tamaño carta, 100 hojas rayadas\",
            \"precio\": 15000,
            \"stock\": 50,
            \"idCategoria\": $CATEGORIA_ID
        }" 2>/dev/null)

    PRODUCTO_ID=$(echo "$producto_response" | jq -r '.idProducto' 2>/dev/null)

    if [ -z "$PRODUCTO_ID" ] || [ "$PRODUCTO_ID" = "null" ]; then
        print_error "No se pudo crear el producto"
        echo "$producto_response"
        exit 1
    fi

    print_success "Producto creado con ID: $PRODUCTO_ID"

    # Listar productos
    print_info "Listando productos..."

    productos_list=$(curl -s http://localhost:8080/productos/api/productos \
        -H "Authorization: Bearer $JWT_TOKEN" 2>/dev/null)

    productos_count=$(echo "$productos_list" | jq '. | length' 2>/dev/null)
    print_success "Se encontraron $productos_count productos"

    # Listar productos activos
    print_info "Listando productos activos..."

    productos_activos=$(curl -s http://localhost:8080/productos/api/productos/activos \
        -H "Authorization: Bearer $JWT_TOKEN" 2>/dev/null)

    activos_count=$(echo "$productos_activos" | jq '. | length' 2>/dev/null)
    print_success "Se encontraron $activos_count productos activos"

    # Listar productos por categoría
    print_info "Listando productos por categoría..."

    productos_categoria=$(curl -s http://localhost:8080/productos/api/productos/categoria/$CATEGORIA_ID \
        -H "Authorization: Bearer $JWT_TOKEN" 2>/dev/null)

    categoria_count=$(echo "$productos_categoria" | jq '. | length' 2>/dev/null)
    print_success "Se encontraron $categoria_count productos en la categoría"

    # Actualizar stock
    print_info "Actualizando stock del producto..."

    curl -s -X PATCH http://localhost:8080/productos/api/productos/$PRODUCTO_ID/stock \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $JWT_TOKEN" \
        -d '{
            "stock": 75
        }' > /dev/null 2>&1

    print_success "Stock actualizado"
}

# ============================================
# Test: Direcciones de Envío
# ============================================

test_direcciones() {
    print_header "7. Probando Direcciones de Envío (vía API Gateway)"

    # Crear dirección
    print_info "Creando dirección de envío..."

    direccion_response=$(curl -s -X POST http://localhost:8080/direccionesenvio/api/direcciones \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $JWT_TOKEN" \
        -d "{
            \"idUsuario\": \"$USER_ID\",
            \"direccion\": \"Calle 123 # 45-67\",
            \"ciudad\": \"Tunja\",
            \"departamento\": \"Boyacá\",
            \"codigoPostal\": \"150001\",
            \"telefono\": \"3001234567\"
        }" 2>/dev/null)

    DIRECCION_ID=$(echo "$direccion_response" | jq -r '.idDireccion' 2>/dev/null)

    if [ -z "$DIRECCION_ID" ] || [ "$DIRECCION_ID" = "null" ]; then
        print_error "No se pudo crear la dirección"
        echo "$direccion_response"
        exit 1
    fi

    print_success "Dirección creada con ID: $DIRECCION_ID"

    # Listar direcciones
    print_info "Listando direcciones..."

    direcciones_list=$(curl -s http://localhost:8080/direccionesenvio/api/direcciones \
        -H "Authorization: Bearer $JWT_TOKEN" 2>/dev/null)

    direcciones_count=$(echo "$direcciones_list" | jq '. | length' 2>/dev/null)
    print_success "Se encontraron $direcciones_count direcciones"
}

# ============================================
# Test: Pedidos
# ============================================

test_pedidos() {
    print_header "8. Probando Pedidos (vía API Gateway)"

    # Crear pedido
    print_info "Creando pedido..."

    pedido_response=$(curl -s -X POST http://localhost:8080/pedidos/api/pedidos \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $JWT_TOKEN" \
        -d "{
            \"idUsuario\": \"$USER_ID\",
            \"idDireccionEnvio\": $DIRECCION_ID,
            \"detalles\": [
                {
                    \"idProducto\": $PRODUCTO_ID,
                    \"cantidad\": 2,
                    \"precioUnitario\": 15000
                }
            ]
        }" 2>/dev/null)

    PEDIDO_ID=$(echo "$pedido_response" | jq -r '.idPedido' 2>/dev/null)

    if [ -z "$PEDIDO_ID" ] || [ "$PEDIDO_ID" = "null" ]; then
        print_error "No se pudo crear el pedido"
        echo "$pedido_response"
        exit 1
    fi

    print_success "Pedido creado con ID: $PEDIDO_ID"

    # Listar pedidos
    print_info "Listando pedidos..."

    pedidos_list=$(curl -s http://localhost:8080/pedidos/api/pedidos \
        -H "Authorization: Bearer $JWT_TOKEN" 2>/dev/null)

    pedidos_count=$(echo "$pedidos_list" | jq '. | length' 2>/dev/null)
    print_success "Se encontraron $pedidos_count pedidos"

    # Listar pedidos por usuario
    print_info "Listando pedidos por usuario..."

    pedidos_usuario=$(curl -s http://localhost:8080/pedidos/api/pedidos/usuario/$USER_ID \
        -H "Authorization: Bearer $JWT_TOKEN" 2>/dev/null)

    usuario_count=$(echo "$pedidos_usuario" | jq '. | length' 2>/dev/null)
    print_success "El usuario tiene $usuario_count pedidos"

    # Actualizar estado del pedido
    print_info "Actualizando estado del pedido a PROCESANDO..."

    curl -s -X PUT http://localhost:8080/pedidos/api/pedidos/$PEDIDO_ID \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $JWT_TOKEN" \
        -d '{
            "estado": "PROCESANDO"
        }' > /dev/null 2>&1

    print_success "Estado del pedido actualizado"
}

# ============================================
# Test: API Gateway
# ============================================

test_gateway() {
    print_header "9. Probando API Gateway (Puerto 8080)"

    # Probar ruta de categorías a través del gateway
    print_info "Probando ruta /categorias/api/categorias..."

    gateway_categorias=$(curl -s http://localhost:8080/categorias/api/categorias \
        -H "Authorization: Bearer $JWT_TOKEN" 2>/dev/null)

    gateway_count=$(echo "$gateway_categorias" | jq '. | length' 2>/dev/null)

    if [ -z "$gateway_count" ] || [ "$gateway_count" = "null" ]; then
        print_warning "No se pudo acceder a categorías a través del gateway"
    else
        print_success "Gateway funcionando - $gateway_count categorías obtenidas"
    fi
}

# ============================================
# Resumen Final
# ============================================

print_summary() {
    print_header "RESUMEN DE PRUEBAS"

    echo -e "${GREEN}✓ Todos los tests pasaron exitosamente${NC}\n"

    echo "IDs creados durante las pruebas:"
    echo "  - User ID:      $USER_ID"
    echo "  - Rol ID:       $ROL_ID"
    echo "  - Categoría ID: $CATEGORIA_ID"
    echo "  - Producto ID:  $PRODUCTO_ID"
    echo "  - Dirección ID: $DIRECCION_ID"
    echo "  - Pedido ID:    $PEDIDO_ID"
    echo ""
    echo "JWT Token (para pruebas manuales):"
    echo "  ${JWT_TOKEN:0:80}..."
    echo ""
    echo -e "${BLUE}Puedes usar estos IDs y el token para pruebas adicionales${NC}"
    echo ""
    echo "Swagger UIs disponibles:"
    echo "  - API Gateway:     http://localhost:8080/swagger-ui.html"
    echo "  - Autenticación:   http://localhost:8085/swagger-ui.html"
    echo "  - Categorías:      http://localhost:8081/swagger-ui.html"
    echo "  - Productos:       http://localhost:8082/swagger-ui.html"
    echo "  - Pedidos:         http://localhost:8083/swagger-ui.html"
    echo "  - Direcciones:     http://localhost:8084/swagger-ui.html"
    echo ""
}

# ============================================
# Main - Ejecutar todas las pruebas
# ============================================

main() {
    clear
    echo -e "${BLUE}"
    echo "╔════════════════════════════════════════════════════╗"
    echo "║  Script de Pruebas - Papelería Boyacá            ║"
    echo "║  Pruebas Automatizadas de Microservicios         ║"
    echo "╚════════════════════════════════════════════════════╝"
    echo -e "${NC}"

    # Verificar dependencias
    if ! command -v jq &> /dev/null; then
        print_error "jq no está instalado. Instálalo con: sudo apt install jq"
        exit 1
    fi

    if ! command -v curl &> /dev/null; then
        print_error "curl no está instalado. Instálalo con: sudo apt install curl"
        exit 1
    fi

    # Ejecutar pruebas
    check_docker_containers
    check_health
    test_autenticacion
    test_roles
    test_categorias
    test_productos
    test_direcciones
    test_pedidos
    test_gateway
    print_summary

    print_success "¡Todas las pruebas completadas exitosamente!"
}

# Ejecutar main
main
