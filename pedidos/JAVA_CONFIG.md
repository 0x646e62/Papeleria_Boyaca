# ⚠️ IMPORTANTE: Configuración de Java 17

## Problema
Este proyecto **DEBE** compilarse con **Java 17**. Si se compila con Java 21, los tests fallarán con:
```
has been compiled by a more recent version of the Java Runtime (class file version 65.0)
```

## Solución Permanente

### 1️⃣ Configurar VS Code (Ya aplicado)
El archivo `.vscode/settings.json` ya está configurado para forzar Java 17.

### 2️⃣ Configurar variables de entorno (Windows PowerShell)

**Opción A: Solo para esta sesión**
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-17"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
```

**Opción B: Permanente (Sistema)**
1. Abrir "Variables de entorno" en Windows
2. Crear/Editar `JAVA_HOME` → `C:\Program Files\Java\jdk-17`
3. Agregar `%JAVA_HOME%\bin` al inicio de `PATH`

### 3️⃣ Verificar antes de compilar
```powershell
.\verify-java.ps1
```

Este script verifica:
- ✅ JAVA_HOME apunta a Java 17
- ✅ `java -version` muestra 17.x.x
- ✅ Maven usa Java 17
- ✅ pom.xml tiene configuración correcta

### 4️⃣ Compilar correctamente
```powershell
# Limpiar y recompilar (recomendado)
Remove-Item -Recurse -Force target
.\mvnw.cmd clean compile

# Ejecutar tests
.\mvnw.cmd test

# Ejecutar aplicación
.\mvnw.cmd spring-boot:run
```

## Configuración del Proyecto

### pom.xml
```xml
<properties>
    <java.version>17</java.version>
</properties>

<build>
    <plugins>
        <plugin>
            <groupId>org.apache.maven.plugins</groupId>
            <artifactId>maven-compiler-plugin</artifactId>
            <configuration>
                <source>17</source>
                <target>17</target>
                <release>17</release>
            </configuration>
        </plugin>
    </plugins>
</build>
```

### .vscode/settings.json
```json
{
  "java.configuration.runtimes": [
    {
      "name": "JavaSE-17",
      "path": "C:\\Program Files\\Java\\jdk-17",
      "default": true
    }
  ],
  "java.jdt.ls.java.home": "C:\\Program Files\\Java\\jdk-17"
}
```

## Troubleshooting

### ❌ Error: "class file version 65.0"
**Causa:** El código se compiló con Java 21  
**Solución:**
```powershell
# 1. Eliminar target
Remove-Item -Recurse -Force target

# 2. Verificar Java
.\verify-java.ps1

# 3. Recompilar
.\mvnw.cmd clean compile
```

### ❌ VS Code sigue usando Java 21
**Solución:**
1. `Ctrl+Shift+P` → "Java: Clean Java Language Server Workspace"
2. Reiniciar VS Code
3. Verificar en la esquina inferior derecha: debe mostrar "Java 17"

### ❌ Maven usa Java 21 aunque JAVA_HOME es 17
**Solución:**
```powershell
# Forzar Maven a usar Java 17
$env:MAVEN_OPTS="-Djava.home=C:\Program Files\Java\jdk-17"
.\mvnw.cmd clean test
```

## Resumen de Archivos Críticos

| Archivo | Propósito | Versión Java |
|---------|-----------|--------------|
| `pom.xml` | Configuración Maven | 17 (triple lock: version, source, target, release) |
| `.vscode/settings.json` | IDE VS Code | 17 |
| `verify-java.ps1` | Script de verificación | Validador |
| `JAVA_CONFIG.md` | Documentación | Esta guía |

## ✅ Verificación Final

Antes de hacer commit o push, ejecuta:
```powershell
# 1. Verificar configuración
.\verify-java.ps1

# 2. Limpiar y compilar
Remove-Item -Recurse -Force target
.\mvnw.cmd clean test

# 3. Si todos los tests pasan → ✅ OK
```

## 📝 Notas para el Equipo

- **NO cambiar `java.version` en pom.xml** sin consultar
- **NO compilar con Java 21** aunque esté instalado
- **SIEMPRE ejecutar `verify-java.ps1`** antes de compilar
- Si cambias de JDK, limpia el workspace de VS Code

---
**Última actualización:** 3 de noviembre, 2025  
**Java Version:** 17.0.12 LTS  
**Spring Boot:** 3.5.7
