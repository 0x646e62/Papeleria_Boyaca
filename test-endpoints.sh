#!/bin/bash
# Script de prueba de endpoints - Papeleria Boyaca
# Prueba con usuario ADMIN y CLIENTE

echo "=================================="
echo "  Test de Endpoints - Papeleria  "
echo "=================================="

BASE_URL="http://localhost:8080"

# Colores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
GRAY='\033[0;90m'
NC='\033[0m' # No Color

# Funcion helper para probar endpoints
test_endpoint() {
    local name="$1"
    local url="$2"
    local token="$3"
    local expected_success="${4:-true}"

    response=$(curl -s -w "\n%{http_code}" -H "Authorization: Bearer $token" "$url" 2>/dev/null)
    http_code=$(echo "$response" | tail -n 1)
    body=$(echo "$response" | sed '$d')

    if [ "$expected_success" = "true" ]; then
        if [ "$http_code" = "200" ]; then
            count=$(echo "$body" | grep -o '\[' | wc -l)
            if [ "$count" -gt 0 ]; then
                items=$(echo "$body" | grep -o '{' | wc -l)
                echo -e "  ${GREEN}OK${NC} - $name ($items items)"
            else
                echo -e "  ${GREEN}OK${NC} - $name"
            fi
        else
            echo -e "  ${RED}ERROR${NC} - $name (HTTP $http_code)"
        fi
    else
        if [ "$http_code" != "200" ]; then
            echo -e "  ${GREEN}OK${NC} - $name bloqueado correctamente"
        else
            echo -e "  ${YELLOW}WARN${NC} - $name deberia fallar pero paso"
        fi
    fi
}

echo ""
echo -e "${CYAN}----------------------------------------${NC}"
echo -e "${CYAN}PRUEBA 1: Usuario ADMIN${NC}"
echo -e "${CYAN}----------------------------------------${NC}"

# Login como ADMIN
echo ""
echo -e "${YELLOW}Login como ADMIN (laura@gmail.com)...${NC}"
admin_response=$(curl -s -X POST "$BASE_URL/api/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email":"laura@gmail.com","password":"1234567"}')

if [ $? -eq 0 ]; then
    admin_token=$(echo "$admin_response" | grep -o '"token":"[^"]*"' | sed 's/"token":"\(.*\)"/\1/')
    admin_rol=$(echo "$admin_response" | grep -o '"rol":"[^"]*"' | sed 's/"rol":"\(.*\)"/\1/')

    echo -e "  ${GREEN}Token recibido${NC}"
    if [ "$admin_rol" = "ADMIN" ]; then
        echo -e "  Rol: ${GREEN}$admin_rol${NC}"
    else
        echo -e "  Rol: ${RED}$admin_rol${NC}"
    fi

    # Probar endpoints con ADMIN
    echo ""
    echo -e "${YELLOW}Probando endpoints con ADMIN:${NC}"
    test_endpoint "Usuarios" "$BASE_URL/api/usuarios" "$admin_token"
    test_endpoint "Roles" "$BASE_URL/api/roles" "$admin_token"
    test_endpoint "Categorias" "$BASE_URL/api/categorias" "$admin_token"
    test_endpoint "Productos" "$BASE_URL/api/productos" "$admin_token"
    test_endpoint "Pedidos" "$BASE_URL/api/pedidos" "$admin_token"
    test_endpoint "Direcciones" "$BASE_URL/api/direcciones" "$admin_token"
else
    echo -e "  ${RED}ERROR en login ADMIN${NC}"
fi

echo ""
echo -e "${CYAN}----------------------------------------${NC}"
echo -e "${CYAN}PRUEBA 2: Usuario CLIENTE${NC}"
echo -e "${CYAN}----------------------------------------${NC}"

# Login como CLIENTE
echo ""
echo -e "${YELLOW}Login como CLIENTE (vanesa@gmail.com)...${NC}"
client_response=$(curl -s -X POST "$BASE_URL/api/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email":"vanesa@gmail.com","password":"123456"}')

if [ $? -eq 0 ]; then
    client_token=$(echo "$client_response" | grep -o '"token":"[^"]*"' | sed 's/"token":"\(.*\)"/\1/')
    client_rol=$(echo "$client_response" | grep -o '"rol":"[^"]*"' | sed 's/"rol":"\(.*\)"/\1/')

    echo -e "  ${GREEN}Token recibido${NC}"
    if [ "$client_rol" = "CLIENTE" ]; then
        echo -e "  Rol: ${GREEN}$client_rol${NC}"
    else
        echo -e "  Rol: ${RED}$client_rol${NC}"
    fi

    # Probar endpoints con CLIENTE
    echo ""
    echo -e "${YELLOW}Probando endpoints con CLIENTE:${NC}"
    echo -e "  ${GRAY}(Los endpoints de solo-ADMIN deberian bloquearse)${NC}"

    test_endpoint "Usuarios (solo ADMIN)" "$BASE_URL/api/usuarios" "$client_token" false
    test_endpoint "Roles (solo ADMIN)" "$BASE_URL/api/roles" "$client_token" false
    test_endpoint "Categorias" "$BASE_URL/api/categorias" "$client_token"
    test_endpoint "Productos" "$BASE_URL/api/productos" "$client_token"
    test_endpoint "Pedidos (solo sus pedidos)" "$BASE_URL/api/pedidos" "$client_token"
    test_endpoint "Direcciones (sus direcciones)" "$BASE_URL/api/direcciones" "$client_token"
else
    echo -e "  ${RED}ERROR en login CLIENTE${NC}"
fi

echo ""
echo -e "${CYAN}==================================${NC}"
echo -e "${CYAN}  Pruebas completadas${NC}"
echo -e "${CYAN}==================================${NC}"
