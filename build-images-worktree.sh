#!/bin/bash

# Script para construir todas las imágenes Docker usando Git Worktree
# Este script debe ejecutarse desde la raíz del proyecto

echo "🐳 Construyendo imágenes Docker para Papelería Boyacá (con Git Worktree)"
echo "=============================================================="

# Array de microservicios: nombre:rama:puerto:directorio
declare -a microservices=(
    "api-gateway:QA-ApiGateway:8080:src"
    "categorias:QA-Categorias:8081:src"
    "productos:QA-Productos:8082:productos"
    "pedidos:QA-Pedidos:8083:pedidos"
    "direccionesenvio:QA-DireccionesEnvio:8084:src"
    "autenticacion:QA-Autenticacion:8085:autenticacion"
    "usuarios:QA-Usuarios:8086:usuarios"
    "roles:QA-Roles:8087:roles"
    "frontend:FrontEnd:3000:frontend"
)

# Guardar la rama actual
current_branch=$(git rev-parse --abbrev-ref HEAD)
echo "📍 Rama actual: $current_branch"

# Directorio temporal para worktrees
worktree_dir=".worktrees"

# Limpiar worktrees anteriores si existen
if [ -d "$worktree_dir" ]; then
    echo "🗑️  Limpiando worktrees anteriores..."
    rm -rf "$worktree_dir"
fi
mkdir -p "$worktree_dir"

success_count=0
error_count=0

# Iterar sobre cada microservicio
for ms in "${microservices[@]}"; do
    IFS=':' read -r name branch port dir <<< "$ms"
    
    echo ""
    echo "🔨 Construyendo: $name"
    
    # Crear worktree para esta rama
    worktree_path="$worktree_dir/$name"
    echo "   Creando worktree para rama: $branch"
    
    if ! git worktree add "$worktree_path" "$branch" > /dev/null 2>&1; then
        echo "   ❌ Error al crear worktree para $branch"
        ((error_count++))
        continue
    fi
    
    # Verificar si existe el directorio del microservicio
    build_path="$worktree_path/$dir"
    if [ ! -d "$build_path" ]; then
        echo "   ❌ Error: No existe el directorio $build_path"
        git worktree remove "$worktree_path" --force > /dev/null 2>&1
        ((error_count++))
        continue
    fi
    
    # Construir la imagen Docker
    image_name="papeleria-boyaca/$name:latest"
    echo "   Construyendo imagen: $image_name"
    
    cd "$build_path" || exit
    if docker build -t "$image_name" . > /dev/null 2>&1; then
        echo "   ✅ Imagen construida exitosamente: $image_name"
        ((success_count++))
    else
        echo "   ❌ Error al construir la imagen para $name"
        ((error_count++))
    fi
    cd - > /dev/null || exit
    
    # Limpiar worktree
    git worktree remove "$worktree_path" --force > /dev/null 2>&1
done

# Limpiar directorio de worktrees
if [ -d "$worktree_dir" ]; then
    rm -rf "$worktree_dir"
fi

echo ""
echo "📋 Listando imágenes creadas:"
docker images | grep papeleria-boyaca

echo ""
echo "✨ Proceso completado!"
echo "   ✅ Exitosas: $success_count"
echo "   ❌ Errores: $error_count"
