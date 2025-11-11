#!/bin/bash
# Script para construir todas las imágenes Docker de los microservicios usando Git Worktree
# Este script debe ejecutarse desde la raíz del proyecto
# Uso: ./build-images.sh

echo "🐳 Construyendo imágenes Docker para Papelería Boyacá (con Git Worktree)"
echo "==============================================================="

# Array de microservicios con sus ramas y estructura real
# Dir: ruta desde la raíz del worktree hasta el directorio con Dockerfile
declare -a microservices=(
    "api-gateway:QA-ApiGateway:8080:api-gateway"
    "categorias:QA-Categorias:8081:Categorias"
    "productos:QA-Productos:8082:productos"
    "pedidos:QA-Pedidos:8083:pedidos"
    "direccionesenvio:QA-DireccionesEnvio:8084:direccionesenvio"
    "autenticacion:QA-Autenticacion:8085:."
    "usuarios:QA-Usuarios:8086:."
    "roles:QA-Roles:8087:."
    "frontend:FrontEnd:3000:frontend"
)

# Guardar la rama actual
current_branch=$(git rev-parse --abbrev-ref HEAD)
echo "📍 Rama actual: $current_branch"

# Limpiar worktrees anteriores (tanto en git como en filesystem)
echo "🗑️  Limpiando worktrees anteriores..."

# Primero, podar worktrees huérfanos
git worktree prune 2>/dev/null

# Luego, remover worktrees en .worktrees
while IFS= read -r wt; do
    if [[ "$wt" == *".worktrees"* ]]; then
        echo "   Removiendo worktree: $wt"
        git worktree remove "$wt" --force 2>/dev/null
    fi
done < <(git worktree list --porcelain | grep "^worktree " | sed 's/worktree //')

# Crear directorio temporal para worktrees
worktree_dir=".worktrees"
if [ -d "$worktree_dir" ]; then
    rm -rf "$worktree_dir"
fi
mkdir -p "$worktree_dir"

# Variable para contar éxitos y errores
success_count=0
error_count=0

for ms_info in "${microservices[@]}"; do
    IFS=':' read -r name branch port dir <<< "$ms_info"
    
    echo ""
    echo "🔨 Construyendo: $name"
    
    # Crear worktree para esta rama
    worktree_path="$worktree_dir/$name"
    echo "   Creando worktree para rama: $branch"
    
    git worktree add "$worktree_path" "$branch" 2>&1 | grep -v "^Preparing\|^Updating\|^HEAD"
    
    if [ $? -ne 0 ]; then
        echo "   ❌ Error al crear worktree para $branch"
        ((error_count++))
        continue
    fi
    
    # Verificar si existe el directorio del microservicio en el worktree
    build_path="$worktree_path/$dir"
    if [ ! -d "$build_path" ]; then
        echo "   ❌ Error: No existe el directorio $build_path"
        git worktree remove "$worktree_path" --force 2>/dev/null
        ((error_count++))
        continue
    fi
    
    # Construir la imagen Docker desde el worktree
    image_name="papeleria-boyaca/$name:latest"
    echo "   Construyendo imagen: $image_name"
    
    cd "$build_path" || exit
    docker build -t "$image_name" . 2>&1 | grep -E "^(ERROR|WARN|=>|#)"
    build_result=${PIPESTATUS[0]}
    cd - > /dev/null
    
    if [ $build_result -eq 0 ]; then
        echo "   ✅ Imagen construida exitosamente: $image_name"
        ((success_count++))
    else
        echo "   ❌ Error al construir la imagen para $name"
        ((error_count++))
    fi
    
    # Limpiar worktree (con reintentos si falla)
    for i in {1..3}; do
        git worktree remove "$worktree_path" --force 2>/dev/null
        if [ $? -eq 0 ]; then
            break
        fi
        sleep 0.5
    done
done

# Limpiar directorio de worktrees (con reintentos)
if [ -d "$worktree_dir" ]; then
    echo ""
    echo "🗑️  Limpiando directorio de worktrees..."
    for i in {1..3}; do
        rm -rf "$worktree_dir" 2>/dev/null
        if [ ! -d "$worktree_dir" ]; then
            break
        fi
        sleep 1
    done
fi

echo ""
echo "📋 Listando imágenes creadas:"
docker images | grep "papeleria-boyaca"

echo ""
echo "✨ Proceso completado!"
echo "   ✅ Exitosas: $success_count"
echo "   ❌ Errores: $error_count"

# Dar permisos de ejecución al archivo
# chmod +x build-images.sh
