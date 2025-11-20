#!/bin/bash

# ============================================
# Build and Test Script - Papeleria Boyaca
# ============================================
# Este script automatiza el proceso completo de:
# 1. Limpieza de Docker cache
# 2. Construccion de imagenes sin cache
# 3. Inicio de contenedores
# 4. Ejecucion de tests automatizados
#
# Uso: ./build-and-test.sh [--skip-build] [--skip-tests] [--clean-docker]

# Opciones por linea de comandos
SKIP_BUILD=false
SKIP_TESTS=false
CLEAN_DOCKER=false

while [[ $# -gt 0 ]]; do
    case $1 in
        --skip-build)
            SKIP_BUILD=true
            shift
            ;;
        --skip-tests)
            SKIP_TESTS=true
            shift
            ;;
        --clean-docker)
            CLEAN_DOCKER=true
            shift
            ;;
        *)
            echo "Opcion desconocida: $1"
            echo "Uso: $0 [--skip-build] [--skip-tests] [--clean-docker]"
            exit 1
            ;;
    esac
done

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Variables globales para tests
JWT_TOKEN=""
USER_ID=""
CATEGORIA_ID=""
PRODUCTO_ID=""
DIRECCION_ID=""
PEDIDO_ID=""
ROL_ID=""

# ============================================
# Variables de configuracion
# ============================================

# Microservicios: nombre:rama:puerto:directorio
declare -a microservices=(
    "api-gateway:QA-ApiGateway:8080:api-gateway"
    "categorias:QA-Categorias:8081:Categorias"
    "productos:QA-Productos:8082:productos"
    "pedidos:QA-Pedidos:8083:pedidos"
    "direccionesenvio:QA-DireccionesEnvio:8084:direccionesenvio"
    "autenticacion:QA-Autenticacion:8085:autenticacion"
    "usuarios:QA-Usuarios:8086:."
    "roles:QA-Roles:8087:."
)

# ============================================
# Funciones auxiliares
# ============================================

print_header() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}\n"
}

print_success() {
    echo -e "${GREEN}[OK] $1${NC}"
}

print_error() {
    echo -e "${RED}[ERROR] $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}[WARN] $1${NC}"
}

print_info() {
    echo -e "${CYAN}[INFO] $1${NC}"
}

# ============================================
# Paso 1: Limpiar Docker (opcional)
# ============================================

clean_docker() {
    print_header "PASO 1: Limpiando Docker"

    print_info "Deteniendo contenedores de Papeleria Boyaca..."
    docker-compose down 2>/dev/null

    if [ "$CLEAN_DOCKER" = true ]; then
        print_warning "Limpiando TODO el cache de Docker (imagenes, contenedores, volumenes)..."
        print_warning "Esto puede tardar varios minutos..."

        docker system prune -af --volumes

        if [ $? -eq 0 ]; then
            print_success "Docker cache limpiado completamente"
        else
            print_error "Error limpiando Docker cache"
            return 1
        fi
    else
        print_info "Solo deteniendo contenedores (usa --clean-docker para limpiar cache completo)"
    fi

    return 0
}

# ============================================
# Paso 2: Construir imagenes sin cache
# ============================================

build_images() {
    print_header "PASO 2: Construyendo Imagenes Docker (sin cache)"

    current_branch=$(git rev-parse --abbrev-ref HEAD)
    print_info "Rama actual: $current_branch"

    success_count=0
    error_count=0

    for ms_info in "${microservices[@]}"; do
        IFS=':' read -r name branch port dir <<< "$ms_info"

        echo ""
        echo -e "${GREEN}Construyendo: $name${NC}"

        # Cambiar a la rama del microservicio
        print_info "Cambiando a rama: $branch"
        git checkout "$branch" 2>/dev/null

        if [ $? -ne 0 ]; then
            print_error "No se pudo cambiar a la rama $branch"
            ((error_count++))
            continue
        fi

        # Verificar si existe el directorio
        if [ ! -d "$dir" ]; then
            print_error "No existe el directorio $dir"
            ((error_count++))
            continue
        fi

        # Construir imagen sin cache
        image_name="papeleria-boyaca/$name:latest"
        print_info "Construyendo: $image_name"

        cd "$dir" || exit
        docker build --no-cache -t "$image_name" . > /dev/null 2>&1
        build_result=$?
        cd - > /dev/null || exit

        if [ $build_result -eq 0 ]; then
            print_success "Imagen construida: $image_name"
            ((success_count++))
        else
            print_error "Error al construir $name"
            ((error_count++))
        fi
    done

    # Volver a la rama original
    print_info "Regresando a rama original: $current_branch"
    git checkout "$current_branch" 2>/dev/null

    echo ""
    echo -e "${CYAN}Resumen de construccion:${NC}"
    echo -e "  ${GREEN}Exitosas: $success_count${NC}"
    echo -e "  ${RED}Errores: $error_count${NC}"

    if [ $error_count -gt 0 ]; then
        print_warning "Algunas imagenes fallaron, pero continuando..."
    fi

    # Listar imagenes creadas
    print_info "Imagenes de Papeleria Boyaca:"
    docker images | grep "papeleria-boyaca"

    return 0
}

# ============================================
# Paso 3: Iniciar contenedores
# ============================================

start_containers() {
    print_header "PASO 3: Iniciando Contenedores"

    print_info "Ejecutando docker-compose up -d..."
    docker-compose up -d

    if [ $? -ne 0 ]; then
        print_error "Error al iniciar contenedores"
        return 1
    fi

    print_success "Contenedores iniciados"

    # Esperar a que los servicios esten listos
    print_info "Esperando 30 segundos para que los servicios inicien..."
    sleep 30

    return 0
}

# ============================================
# Paso 4: Verificar contenedores
# ============================================

check_containers() {
    print_header "PASO 4: Verificando Contenedores"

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
            print_success "$service esta corriendo"
        else
            print_error "$service NO esta corriendo"
            all_running=false
        fi
    done

    if [ "$all_running" = false ]; then
        print_error "Algunos contenedores no estan corriendo"
        return 1
    fi

    print_success "Todos los contenedores estan corriendo"
    return 0
}

# ============================================
# Paso 5: Verificar Health Checks
# ============================================

check_health() {
    print_header "PASO 5: Verificando Health Checks"

    endpoints=(
        "http://localhost:8080/gateway/health|API Gateway"
        "http://localhost:8085/actuator/health|Autenticacion"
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
                print_success "$name esta saludable (HTTP $response)"
            else
                print_warning "$name no esta listo aun (HTTP $response)"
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
        print_error "Algunos servicios no estan saludables despues de $max_retries intentos"
        return 1
    fi

    print_success "Todos los servicios estan saludables"
    return 0
}

# ============================================
# Paso 6: Test - Autenticacion
# ============================================

test_autenticacion() {
    print_header "PASO 6: Probando Autenticacion"

    # Probar con usuario existente laura@gmail.com
    TEST_EMAIL="laura@gmail.com"
    TEST_PASSWORD="123456"

    print_info "Iniciando sesion con: $TEST_EMAIL"

    login_response=$(curl -s -X POST http://localhost:8085/api/auth/login \
        -H "Content-Type: application/json" \
        -d "{
            \"email\": \"$TEST_EMAIL\",
            \"password\": \"$TEST_PASSWORD\"
        }" 2>/dev/null)

    # Extraer token
    JWT_TOKEN=$(echo "$login_response" | jq -r '.token' 2>/dev/null)
    USER_ID=$(echo "$login_response" | jq -r '.email' 2>/dev/null)
    USER_ROLE=$(echo "$login_response" | jq -r '.role' 2>/dev/null)

    if [ -z "$JWT_TOKEN" ] || [ "$JWT_TOKEN" = "null" ]; then
        print_error "Error en login"
        echo "$login_response"
        return 1
    fi

    print_success "Login exitoso"
    print_info "User ID: $USER_ID"
    print_info "Role: $USER_ROLE"
    print_info "Token: ${JWT_TOKEN:0:50}..."

    # Verificar que el rol sea ADMIN
    if [ "$USER_ROLE" = "ADMIN" ]; then
        print_success "Usuario tiene rol ADMIN correcto"
    else
        print_warning "Usuario tiene rol $USER_ROLE (esperado: ADMIN)"
    fi

    return 0
}

# ============================================
# Paso 7: Test - INTERNAL_TOKEN
# ============================================

test_internal_token() {
    print_header "PASO 7: Probando INTERNAL_TOKEN"

    print_info "Probando comunicacion entre autenticacion y usuarios..."

    response=$(curl -s -X GET http://localhost:8086/api/usuarios/email/laura@gmail.com \
        -H "Authorization: Bearer papeleria-internal-token-12345" \
        -w "\n%{http_code}" 2>/dev/null)

    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | head -n-1)

    if [ "$http_code" = "200" ]; then
        print_success "INTERNAL_TOKEN funciona correctamente"
        print_info "Respuesta del servicio usuarios: $body"
        return 0
    else
        print_error "INTERNAL_TOKEN fallo (HTTP $http_code)"
        echo "$body"
        return 1
    fi
}

# ============================================
# Paso 8: Test - APIs basicas
# ============================================

test_basic_apis() {
    print_header "PASO 8: Probando APIs Basicas"

    # Test Categorias
    print_info "Probando API de Categorias..."
    categorias_response=$(curl -s http://localhost:8080/api/categorias \
        -H "Authorization: Bearer $JWT_TOKEN" 2>/dev/null)
    categorias_count=$(echo "$categorias_response" | jq '. | length' 2>/dev/null)

    if [ ! -z "$categorias_count" ] && [ "$categorias_count" != "null" ]; then
        print_success "Categorias: $categorias_count encontradas"
    else
        print_warning "Error en Categorias"
    fi

    # Test Productos
    print_info "Probando API de Productos..."
    productos_response=$(curl -s http://localhost:8080/api/productos \
        -H "Authorization: Bearer $JWT_TOKEN" 2>/dev/null)
    productos_count=$(echo "$productos_response" | jq '. | length' 2>/dev/null)

    if [ ! -z "$productos_count" ] && [ "$productos_count" != "null" ]; then
        print_success "Productos: $productos_count encontrados"
    else
        print_warning "Error en Productos"
    fi

    # Test Roles
    print_info "Probando API de Roles..."
    roles_response=$(curl -s http://localhost:8080/api/roles \
        -H "Authorization: Bearer $JWT_TOKEN" 2>/dev/null)
    roles_count=$(echo "$roles_response" | jq '. | length' 2>/dev/null)

    if [ ! -z "$roles_count" ] && [ "$roles_count" != "null" ]; then
        print_success "Roles: $roles_count encontrados"
    else
        print_warning "Error en Roles"
    fi

    return 0
}

# ============================================
# Main - Ejecutar proceso completo
# ============================================

main() {
    clear

    echo -e "${BLUE}"
    echo "╔════════════════════════════════════════════════════╗"
    echo "║  Build and Test Script - Papeleria Boyaca        ║"
    echo "║  Construccion y Pruebas Automatizadas            ║"
    echo "╚════════════════════════════════════════════════════╝"
    echo -e "${NC}"

    # Verificar dependencias
    if ! command -v jq &> /dev/null; then
        print_error "jq no esta instalado. Instalalo con: sudo apt install jq"
        exit 1
    fi

    if ! command -v curl &> /dev/null; then
        print_error "curl no esta instalado. Instalalo con: sudo apt install curl"
        exit 1
    fi

    start_time=$(date +%s)

    # Paso 1: Limpiar Docker
    if ! clean_docker; then
        print_error "Fallo en limpieza de Docker"
        exit 1
    fi

    # Paso 2: Construir imagenes
    if [ "$SKIP_BUILD" = false ]; then
        build_images
    else
        print_info "Saltando construccion de imagenes (--skip-build)"
    fi

    # Paso 3: Iniciar contenedores
    if ! start_containers; then
        print_error "Fallo al iniciar contenedores"
        exit 1
    fi

    # Paso 4: Verificar contenedores
    if ! check_containers; then
        print_error "Fallo verificacion de contenedores"
        exit 1
    fi

    # Paso 5: Verificar health checks
    if ! check_health; then
        print_error "Fallo verificacion de health checks"
        exit 1
    fi

    # Ejecutar tests
    if [ "$SKIP_TESTS" = false ]; then
        # Paso 6: Test Autenticacion
        if ! test_autenticacion; then
            print_error "Fallo test de autenticacion"
            exit 1
        fi

        # Paso 7: Test INTERNAL_TOKEN
        if ! test_internal_token; then
            print_error "Fallo test de INTERNAL_TOKEN"
            exit 1
        fi

        # Paso 8: Test APIs basicas
        test_basic_apis
    else
        print_info "Saltando tests (--skip-tests)"
    fi

    end_time=$(date +%s)
    duration=$((end_time - start_time))
    duration_minutes=$(echo "scale=2; $duration / 60" | bc)

    print_header "RESUMEN FINAL"
    print_success "Todos los pasos completados exitosamente"
    echo ""
    echo -e "${CYAN}Tiempo total: $duration_minutes minutos${NC}"
    echo ""
    echo -e "${BLUE}Servicios disponibles:${NC}"
    echo "  - API Gateway:     http://localhost:8080"
    echo "  - Autenticacion:   http://localhost:8085"
    echo "  - Categorias:      http://localhost:8081"
    echo "  - Productos:       http://localhost:8082"
    echo "  - Pedidos:         http://localhost:8083"
    echo "  - Direcciones:     http://localhost:8084"
    echo "  - Usuarios:        http://localhost:8086"
    echo "  - Roles:           http://localhost:8087"
    echo ""
    echo -e "${BLUE}Swagger UIs:${NC}"
    echo "  - http://localhost:8080/swagger-ui.html"
    echo ""
}

# Ejecutar main
main
