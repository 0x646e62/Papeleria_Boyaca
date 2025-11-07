# ============================================
# TEMPLATE DE DOCKERFILE PARA MICROSERVICIOS
# ============================================
# Este archivo contiene el template estándar para crear Dockerfiles
# en cada microservicio de Papelería Boyacá

# INSTRUCCIONES:
# 1. Copiar este contenido en un archivo llamado "Dockerfile" 
#    en la raíz de cada microservicio
# 2. Ajustar el SERVER_PORT según corresponda
# 3. Ajustar el healthcheck endpoint si es necesario

-------------------
TEMPLATE DOCKERFILE:
-------------------

# Etapa de compilación
FROM eclipse-temurin:17-jdk-alpine AS build

WORKDIR /app

# Copiar archivos de Maven
COPY pom.xml .
COPY .mvn .mvn
COPY mvnw .

# Dar permisos de ejecución a mvnw
RUN chmod +x mvnw

# Descargar dependencias
RUN ./mvnw dependency:go-offline -B

# Copiar código fuente
COPY src ./src

# Compilar aplicación
RUN ./mvnw clean package -DskipTests

# Etapa de producción
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Instalar wget para healthcheck
RUN apk add --no-cache wget

# Copiar JAR compilado
COPY --from=build /app/target/*.jar app.jar

# Variables de entorno por defecto (AJUSTAR SEGÚN MICROSERVICIO)
ENV SERVER_PORT=8081
ENV SPRING_PROFILES_ACTIVE=docker

# Exponer puerto (AJUSTAR SEGÚN MICROSERVICIO)
EXPOSE 8081

# Healthcheck (AJUSTAR ENDPOINT SI ES NECESARIO)
HEALTHCHECK --interval=30s --timeout=3s --start-period=60s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:8081/actuator/health || exit 1

# Ejecutar aplicación
ENTRYPOINT ["java", "-jar", "app.jar"]

-------------------
TEMPLATE .dockerignore:
-------------------

target/
.mvn/wrapper/maven-wrapper.jar
.git/
.gitignore
.env
*.md
.vscode/
.idea/
*.iml
*.log

-------------------
PUERTOS POR MICROSERVICIO:
-------------------

Categorias:       8081
Productos:        8082
Pedidos:          8083
DireccionesEnvio: 8084
Autenticacion:    8085
Usuarios:         8086
Roles:            8087
API Gateway:      8080
