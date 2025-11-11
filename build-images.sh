#!/bin/bash
# Script para construir todas las imágenes Docker de los microservicios
# Este script debe ejecutarse desde la raíz del proyecto
# Uso: ./build-images.sh

echo "🐳 Construyendo imágenes Docker para Papelería Boyacá"
echo "================================================="

# Array de microservicios con sus ramas y directorios
declare -a microservices=(
    "api-gateway:QA-ApiGateway:8080:api-gateway"
    "categorias:QA-Categorias:8081:Categorias"
    "productos:QA-Productos:8082:productos"
    "pedidos:QA-Pedidos:8083:pedidos"
    "direccionesenvio:QA-DireccionesEnvio:8084:direccionesenvio"
    "autenticacion:QA-Autenticacion:8085:autenticacion"
    "usuarios:QA-Usuarios:8086:usuarios"
    "roles:QA-Roles:8087:roles"
)

# Guardar la rama actual
current_branch=$(git rev-parse --abbrev-ref HEAD)
echo "📍 Rama actual: $current_branch"

# Variable para contar éxitos y errores
success_count=0
error_count=0

for ms_info in "${microservices[@]}"; do
    IFS=':' read -r name branch port dir <<< "$ms_info"
    
    echo ""
    echo "🔨 Construyendo: $name"
    
    # Cambiar a la rama del microservicio
    echo "   Cambiando a rama: $branch"
    git checkout "$branch" 2>/dev/null
    
    if [ $? -ne 0 ]; then
        echo "   ❌ Error al cambiar a la rama $branch"
        ((error_count++))
        continue
    fi
    
    # Construir la imagen Docker
    image_name="papeleria-boyaca/$name:latest"
    echo "   Construyendo imagen: $image_name"
    
    # Verificar si existe el directorio
    if [ ! -d "$dir" ]; then
        echo "   ❌ Error: No existe el directorio $dir"
        ((error_count++))
        continue
    fi
    
    # Construir desde el directorio del microservicio
    cd "$dir" || exit
    docker build -t "$image_name" . 2>&1
    build_result=$?
    cd ..
    
    if [ $build_result -eq 0 ]; then
        echo "   ✅ Imagen construida exitosamente: $image_name"
        ((success_count++))
    else
        echo "   ❌ Error al construir la imagen para $name"
        ((error_count++))
    fi
done

# Volver a la rama original
echo ""
echo "🔄 Regresando a la rama original: $current_branch"
git checkout "$current_branch"

echo ""
echo "📋 Listando imágenes creadas:"
docker images | grep "papeleria-boyaca"

echo ""
echo "✨ Proceso completado!"
echo "   ✅ Exitosas: $success_count"
echo "   ❌ Errores: $error_count"

# Dar permisos de ejecución al archivo
# chmod +x build-images.sh
