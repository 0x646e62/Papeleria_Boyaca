# Papelería Boyacá - Docker Deployment Guide

## 📋 Prerequisites

- Git installed
- Docker and Docker Compose installed
- At least 8GB of RAM available
- Ports 8080-8087 and 3000 available

## 🚀 Quick Start - Windows

1. **Clone the repository:**
   ```powershell
   git clone <repository-url>
   cd Papeleria_Boyaca
   ```

2. **Checkout the main deployment branch:**
   ```powershell
   git checkout QA-ApiGateway
   ```

3. **The `.env` file is already configured with credentials** (private repo)

4. **Build all Docker images:**
   ```powershell
   .\build-images.ps1
   ```

5. **Start all services:**
   ```powershell
   docker-compose up -d
   ```

6. **Check service status:**
   ```powershell
   docker-compose ps
   docker-compose logs -f
   ```

## 🐧 Quick Start - Linux

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd Papeleria_Boyaca
   ```

2. **Checkout the main deployment branch:**
   ```bash
   git checkout QA-ApiGateway
   ```

3. **The `.env` file is already configured with credentials** (private repo)

4. **Give execution permissions to the build script:**
   ```bash
   chmod +x build-images.sh
   ```

5. **Build all Docker images:**
   ```bash
   ./build-images.sh
   ```

6. **Start all services:**
   ```bash
   docker-compose up -d
   ```

7. **Check service status:**
   ```bash
   docker-compose ps
   docker-compose logs -f
   ```

## 🏗️ Architecture

The system consists of 8 microservices connected via Docker network `papeleria-network`:

| Service | Port | Purpose |
|---------|------|---------|
| API Gateway | 8080 | Entry point for all requests |
| Categorias | 8081 | Product categories management |
| Productos | 8082 | Products management |
| Pedidos | 8083 | Orders management |
| DireccionesEnvio | 8084 | Shipping addresses |
| Autenticacion | 8085 | User authentication & JWT |
| Usuarios | 8086 | User management |
| Roles | 8087 | Role-based access control |

## 📁 Project Structure

```
Papeleria_Boyaca/
├── .env                      # Environment variables with credentials
├── docker-compose.yml        # Orchestration file
├── build-images.ps1         # Windows build script
├── build-images.sh          # Linux build script
├── api-gateway/             # Branch: QA-ApiGateway
├── Categorias/              # Branch: QA-Categorias
├── productos/               # Branch: QA-Productos
├── pedidos/                 # Branch: QA-Pedidos
├── direccionesenvio/        # Branch: QA-DireccionesEnvio
├── autenticacion/           # Branch: QA-Autenticacion (src/)
├── usuarios/                # Branch: QA-Usuarios (src/)
└── roles/                   # Branch: QA-Roles (src/)
```

## 🔧 Useful Commands

### View logs of a specific service:
```bash
docker-compose logs -f <service-name>
# Example: docker-compose logs -f api-gateway
```

### Restart a specific service:
```bash
docker-compose restart <service-name>
```

### Stop all services:
```bash
docker-compose down
```

### Rebuild a specific service:
```bash
docker-compose build <service-name>
docker-compose up -d <service-name>
```

### Clean everything (including volumes):
```bash
docker-compose down -v
docker system prune -a
```

## 🔍 Health Checks

All services expose health check endpoints:

- API Gateway: http://localhost:8080/actuator/health
- Categorias: http://localhost:8081/actuator/health
- Productos: http://localhost:8082/actuator/health
- Pedidos: http://localhost:8083/actuator/health
- DireccionesEnvio: http://localhost:8084/actuator/health
- Autenticacion: http://localhost:8085/actuator/health
- Usuarios: http://localhost:8086/actuator/health
- Roles: http://localhost:8087/actuator/health

## 🗄️ Database

All services connect to a shared Supabase PostgreSQL database:
- Host: aws-1-us-east-2.pooler.supabase.com:5432
- Database: postgres
- Each service uses its own schema

The `.env` file already contains all necessary credentials.

## ⚠️ Known Issues

Some services (Roles, Usuarios, Autenticacion) may fail if they try to load `.env` file via Dotenv library in Docker. These services need to be configured to use environment variables directly when running in Docker profile.

**Temporary fix:** Ensure these services check for `SPRING_PROFILES_ACTIVE=docker` before trying to load Dotenv.

## 🔐 Security Notes

- The `.env` file contains production credentials
- This is a private repository - credentials are included for development
- Do NOT commit `.env` to public repositories
- Change all secrets before production deployment

## 📞 Support

For issues or questions, contact the development team.
