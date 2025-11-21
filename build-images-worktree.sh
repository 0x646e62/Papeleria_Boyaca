#!/bin/bash

# Script para construir todas las imágenes Docker usando Git Worktree
# Este script debe ejecutarse desde la raíz del proyecto

echo "🐳 Construyendo imágenes Docker para Papelería Boyacá (con Git Worktree)"
echo "=============================================================="

# Array de microservicios: nombre:rama:puerto:directorio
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

# Guardar la rama actual
current_branch=$(git rev-parse --abbrev-ref HEAD)
echo "📍 Rama actual: $current_branch"

# Directorio temporal para worktrees
worktree_dir=".worktrees"

# Verbose mode: set to 1 to show git/docker output (helpful for debugging)
VERBOSE=1

# helper: case-insensitive directory finder under a path
find_dir_ci() {
    local base="$1" target="$2"
    # exact match first
    if [ -d "$base/$target" ]; then
        echo "$base/$target"
        return 0
    fi
    # look for case-insensitive match
    if [ -d "$base" ]; then
        for d in "$base"/*; do
            [ -d "$d" ] || continue
            name=$(basename "$d")
            if [ "$(echo "$name" | tr '[:upper:]' '[:lower:]')" = "$(echo "$target" | tr '[:upper:]' '[:lower:]')" ]; then
                echo "$d"
                return 0
            fi
        done
    fi
    return 1
}

# Limpiar worktrees anteriores (tanto en filesystem como en git)
echo "🗑️  Limpiando worktrees anteriores..."

# PRIMERO: Eliminar físicamente el directorio .worktrees
if [ -d "$worktree_dir" ]; then
    echo "   Eliminando directorio $worktree_dir..."
    rm -rf "$worktree_dir"
fi

# SEGUNDO: Limpiar worktrees registrados en git
echo "   Limpiando registros de git..."
git worktree prune 2>/dev/null

# TERCERO: Crear directorio limpio para worktrees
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

    added_worktree=0
    # Si la rama es la rama actual, usar el worktree actual en lugar de crear uno nuevo
    if [ "$branch" = "$current_branch" ]; then
        echo "   ⚠️  La rama $branch es la rama actual; usando worktree actual '.'"
        worktree_path="."
    else
        # mostrar salida de git para facilitar debug cuando VERBOSE=1
        if [ "$VERBOSE" -eq 1 ]; then
            git worktree add "$worktree_path" "$branch"
            rc=$?
        else
            git worktree add "$worktree_path" "$branch" > /dev/null 2>&1
            rc=$?
        fi
        if [ $rc -ne 0 ]; then
            echo "   ❌ Error al crear worktree para $branch"
            ((error_count++))
            continue
        fi
        added_worktree=1
    fi

    # Verificar si existe el directorio del microservicio, con búsqueda case-insensitive como fallback
    build_path="$worktree_path/$dir"
    if [ ! -d "$build_path" ]; then
        echo "   ⚠️  No existe el directorio esperado $build_path, buscando alternativas..."
        alt=$(find_dir_ci "$worktree_path" "$dir" || true)
        if [ -n "$alt" ]; then
            echo "   ✅ Se encontró directorio alternativo: $alt"
            build_path="$alt"
        else
            # intentar localizar por nombre del servicio
            alt2=$(find_dir_ci "$worktree_path" "$name" || true)
            if [ -n "$alt2" ]; then
                echo "   ✅ Se encontró directorio alternativo por nombre de servicio: $alt2"
                build_path="$alt2"
            else
                echo "   ❌ Error: No existe el directorio $worktree_path/$dir ni alternativas encontradas"
                if [ $added_worktree -eq 1 ]; then
                    git worktree remove "$worktree_path" --force
                fi
                ((error_count++))
                continue
            fi
        fi
    fi
    
    # Construir la imagen Docker
    image_name="papeleria-boyaca/$name:latest"
    echo "   Construyendo imagen: $image_name"
    
    echo "   → Construyendo desde: $build_path"
    pushd "$build_path" > /dev/null || { echo "   ❌ No se puede acceder a $build_path"; ((error_count++)); if [ $added_worktree -eq 1 ]; then git worktree remove "$worktree_path" --force; fi; continue; }
    if [ "$VERBOSE" -eq 1 ]; then
        if docker build -t "$image_name" .; then
            echo "   ✅ Imagen construida exitosamente: $image_name"
            ((success_count++))
        else
            echo "   ❌ Error al construir la imagen para $name"
            ((error_count++))
        fi
    else
        if docker build -t "$image_name" . > /dev/null 2>&1; then
            echo "   ✅ Imagen construida exitosamente: $image_name"
            ((success_count++))
        else
            echo "   ❌ Error al construir la imagen para $name"
            ((error_count++))
        fi
    fi
    popd > /dev/null || exit
    
    # Limpiar worktree si fue añadido por este script
    if [ "$added_worktree" -eq 1 ]; then
        git worktree remove "$worktree_path" --force
    fi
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
