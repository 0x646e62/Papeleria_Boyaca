# Documentación de Pruebas - Testing con JUnit 5 y Mockito

## 📋 Índice

1. [Visión General](#visión-general)
2. [Estructura de Tests](#estructura-de-tests)
3. [Tecnologías Utilizadas](#tecnologías-utilizadas)
4. [Tipos de Tests](#tipos-de-tests)
5. [Ejecutar Tests](#ejecutar-tests)
6. [Cobertura de Código](#cobertura-de-código)
7. [Mejores Prácticas](#mejores-prácticas)

---

## 1. Visión General

El microservicio de Pedidos cuenta con una suite completa de pruebas que incluye:

- **✅ Tests Unitarios** - Verifican componentes individuales en aislamiento
- **✅ Tests de Integración** - Verifican el funcionamiento end-to-end
- **✅ Tests de Repositorio** - Verifican la persistencia de datos

### Cobertura de Tests

| Componente | Tipo | Archivo | Tests |
|------------|------|---------|-------|
| PedidoService | Unitario | `PedidoServiceTest.java` | 14 tests |
| PedidoController | Unitario | `PedidoControllerTest.java` | 13 tests |
| API Completa | Integración | `PedidoIntegrationTest.java` | 10 tests |
| PedidoJpaRepository | Repositorio | `PedidoJpaRepositoryTest.java` | 8 tests |

**Total: 45+ tests automatizados** 🎯

---

## 2. Estructura de Tests

```
src/test/java/pedidos/
├── domain/
│   └── service/
│       └── PedidoServiceTest.java           # Tests unitarios del servicio
├── infrastructure/
│   ├── rest/
│   │   └── PedidoControllerTest.java        # Tests unitarios del controlador
│   └── persistence/
│       └── PedidoJpaRepositoryTest.java     # Tests de repositorio
└── integration/
    └── PedidoIntegrationTest.java           # Tests de integración

src/test/resources/
└── application-test.properties              # Configuración para tests
```

---

## 3. Tecnologías Utilizadas

### Frameworks de Testing

```xml
<!-- JUnit 5 - Framework de testing moderno -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-test</artifactId>
    <scope>test</scope>
</dependency>

<!-- H2 Database - Base de datos en memoria para tests -->
<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <scope>test</scope>
</dependency>
```

### Componentes Incluidos

- **JUnit 5 (Jupiter)** - Framework de testing
- **Mockito** - Framework para mocks y stubs
- **MockMvc** - Testing de APIs REST
- **AssertJ** - Assertions fluidas
- **H2 Database** - Base de datos en memoria
- **Spring Boot Test** - Utilidades de testing para Spring

---

## 4. Tipos de Tests

### 4.1 Tests Unitarios - PedidoServiceTest

**Objetivo:** Verificar la lógica de negocio del servicio en aislamiento.

**Características:**
- ✅ Usa `@ExtendWith(MockitoExtension.class)`
- ✅ Mockea dependencias con `@Mock`
- ✅ No levanta el contexto de Spring
- ✅ Ejecución muy rápida (~200ms)

**Tests Incluidos:**

```java
✓ testCrearPedido_DebeCalcularTotalYAsignarDefectos
✓ testCrearPedido_DebeCalcularTotalCorrectamente
✓ testObtenerPorId_DebeRetornarPedidoConDetalles
✓ testObtenerPorId_DebeLanzarExcepcionSiNoExiste
✓ testObtenerTodos_DebeRetornarListaConDetalles
✓ testObtenerPorUsuario_DebeRetornarPedidosDelUsuario
✓ testObtenerPorEstado_DebeRetornarPedidosConEseEstado
✓ testActualizarEstado_DebeCambiarEstado
✓ testActualizarEstado_DebeLanzarExcepcionSiNoExiste
✓ testCancelar_DebeCambiarEstadoACancelado
✓ testEliminar_DebeEliminarPedidoYDetalles
✓ testEliminar_DebeLanzarExcepcionSiNoExiste
✓ testCrearPedido_ConListaVacia
```

**Ejemplo de Test:**

```java
@Test
@DisplayName("Crear pedido - Debe calcular total y asignar valores por defecto")
void testCrearPedido_DebeCalcularTotalYAsignarDefectos() {
    // Given - Preparar datos
    Pedido pedidoNuevo = Pedido.builder()
            .idUsuario(1)
            .detalles(detallesMock)
            .build();

    when(pedidoRepository.save(any(Pedido.class))).thenReturn(pedidoGuardado);
    
    // When - Ejecutar método
    Pedido resultado = pedidoService.crear(pedidoNuevo);

    // Then - Verificar resultado
    assertNotNull(resultado);
    assertEquals(new BigDecimal("55000.00"), resultado.getTotal());
    assertEquals("PENDIENTE", resultado.getEstado());
    verify(pedidoRepository, times(1)).save(any(Pedido.class));
}
```

---

### 4.2 Tests Unitarios - PedidoControllerTest

**Objetivo:** Verificar los endpoints REST sin levantar el servidor.

**Características:**
- ✅ Usa `@WebMvcTest(PedidoController.class)`
- ✅ Solo carga el controlador, no todo el contexto
- ✅ Mockea el servicio con `@MockBean`
- ✅ Usa MockMvc para simular peticiones HTTP

**Tests Incluidos:**

```java
✓ testCrearPedido_DebeRetornar201
✓ testObtenerPorId_DebeRetornar200
✓ testObtenerPorId_DebeRetornar404
✓ testObtenerTodos_DebeRetornar200
✓ testObtenerPorUsuario_DebeRetornar200
✓ testObtenerPorEstado_DebeRetornar200
✓ testActualizarEstado_DebeRetornar200
✓ testCancelarPedido_DebeRetornar200
✓ testEliminarPedido_DebeRetornar204
✓ testEliminarPedido_PedidoNoExiste
✓ testCrearPedido_ConDatosInvalidos
✓ testObtenerPorUsuario_ListaVacia
✓ testObtenerPorEstado_EstadosValidos
```

**Ejemplo de Test:**

```java
@Test
@DisplayName("POST /api/pedidos - Debe crear un pedido exitosamente")
void testCrearPedido_DebeRetornar201() throws Exception {
    when(pedidoService.crear(any(Pedido.class))).thenReturn(pedidoMock);

    mockMvc.perform(post("/api/pedidos")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(pedidoNuevo)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.idPedido").value(1))
            .andExpect(jsonPath("$.total").value(55000.00))
            .andExpect(jsonPath("$.estado").value("PENDIENTE"));
}
```

---

### 4.3 Tests de Integración - PedidoIntegrationTest

**Objetivo:** Verificar el flujo completo de la aplicación con base de datos real.

**Características:**
- ✅ Usa `@SpringBootTest` - Levanta el contexto completo
- ✅ Usa `@AutoConfigureMockMvc` - Configura MockMvc
- ✅ Base de datos H2 en memoria
- ✅ Perfil de test: `@ActiveProfiles("test")`
- ✅ Tests transaccionales

**Tests Incluidos:**

```java
✓ testFlujoCompletoCRUD - Crear, Obtener, Actualizar, Eliminar
✓ testListarTodosPedidos
✓ testFiltrarPorUsuario
✓ testFiltrarPorEstado
✓ testPedidoNoEncontrado
✓ testCalculoTotalAutomatico
✓ testValoresPorDefecto
✓ testEliminacionEnCascada
✓ testMultiplesActualizacionesEstado
✓ testCrearPedidoSinDetalles
```

**Ejemplo de Test:**

```java
@Test
@DisplayName("Integration: Flujo completo - Crear, Obtener, Actualizar y Eliminar")
@Transactional
void testFlujoCompletoCRUD() throws Exception {
    // 1. CREAR
    mockMvc.perform(post("/api/pedidos")
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(pedido)))
        .andExpect(status().isCreated());
    
    // 2. OBTENER
    mockMvc.perform(get("/api/pedidos/1"))
        .andExpect(status().isOk());
    
    // 3. ACTUALIZAR
    mockMvc.perform(patch("/api/pedidos/1/estado?estado=PROCESANDO"))
        .andExpect(status().isOk());
    
    // 4. ELIMINAR
    mockMvc.perform(delete("/api/pedidos/1"))
        .andExpect(status().isNoContent());
}
```

---

### 4.4 Tests de Repositorio - PedidoJpaRepositoryTest

**Objetivo:** Verificar las operaciones de persistencia.

**Características:**
- ✅ Usa `@DataJpaTest` - Solo carga capa de persistencia
- ✅ TestEntityManager para manipulación directa
- ✅ Base de datos H2 en memoria
- ✅ Muy rápido (~500ms todos los tests)

**Tests Incluidos:**

```java
✓ testGuardarYRecuperar
✓ testFindByIdUsuario
✓ testFindByEstado
✓ testActualizarEstado
✓ testEliminarPedido
✓ testExistsById
✓ testFindAll
✓ testValoresPorDefecto
```

---

## 5. Ejecutar Tests

### 5.1 Ejecutar Todos los Tests

```powershell
# Con Maven Wrapper
.\mvnw.cmd test

# Con Maven instalado
mvn test
```

**Salida esperada:**
```
[INFO] Tests run: 45, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
```

### 5.2 Ejecutar Tests Específicos

```powershell
# Solo tests unitarios del servicio
.\mvnw.cmd test -Dtest=PedidoServiceTest

# Solo tests del controlador
.\mvnw.cmd test -Dtest=PedidoControllerTest

# Solo tests de integración
.\mvnw.cmd test -Dtest=PedidoIntegrationTest

# Solo tests de repositorio
.\mvnw.cmd test -Dtest=PedidoJpaRepositoryTest
```

### 5.3 Ejecutar un Test Individual

```powershell
# Ejecutar un método específico
.\mvnw.cmd test -Dtest=PedidoServiceTest#testCrearPedido_DebeCalcularTotalYAsignarDefectos
```

### 5.4 Ejecutar con Reportes Detallados

```powershell
# Generar reporte de Surefire
.\mvnw.cmd test
# Ver reporte en: target/surefire-reports/index.html
```

### 5.5 Ejecutar en Modo Watch (Desarrollo)

```powershell
# Ejecutar tests continuamente cuando cambien archivos
.\mvnw.cmd test -Dspring-boot.run.fork=false
```

---

## 6. Cobertura de Código

### 6.1 Generar Reporte de Cobertura

Agregar plugin JaCoCo al `pom.xml`:

```xml
<plugin>
    <groupId>org.jacoco</groupId>
    <artifactId>jacoco-maven-plugin</artifactId>
    <version>0.8.11</version>
    <executions>
        <execution>
            <goals>
                <goal>prepare-agent</goal>
            </goals>
        </execution>
        <execution>
            <id>report</id>
            <phase>test</phase>
            <goals>
                <goal>report</goal>
            </goals>
        </execution>
    </executions>
</plugin>
```

### 6.2 Ejecutar con Cobertura

```powershell
.\mvnw.cmd clean test jacoco:report
```

**Ver reporte:** `target/site/jacoco/index.html`

### 6.3 Cobertura Esperada

| Capa | Cobertura Esperada |
|------|-------------------|
| Domain Service | > 90% |
| REST Controller | > 85% |
| Repository | > 80% |
| **Total** | **> 85%** |

---

## 7. Mejores Prácticas

### 7.1 Nombrar Tests

✅ **Usar nombres descriptivos:**
```java
@Test
@DisplayName("Crear pedido - Debe calcular total y asignar valores por defecto")
void testCrearPedido_DebeCalcularTotalYAsignarDefectos() { ... }
```

❌ **Evitar nombres genéricos:**
```java
@Test
void test1() { ... }  // ❌ No descriptivo
```

### 7.2 Patrón AAA (Arrange-Act-Assert)

```java
@Test
void testEjemplo() {
    // Arrange (Given) - Preparar datos
    Pedido pedido = crearPedidoDePrueba();
    when(repository.save(any())).thenReturn(pedido);
    
    // Act (When) - Ejecutar acción
    Pedido resultado = service.crear(pedido);
    
    // Assert (Then) - Verificar resultado
    assertNotNull(resultado);
    assertEquals("PENDIENTE", resultado.getEstado());
}
```

### 7.3 Un Concepto por Test

✅ **Un test, una verificación:**
```java
@Test
void testCalcularTotal() {
    // Solo verifica el cálculo del total
}

@Test
void testAsignarEstadoPorDefecto() {
    // Solo verifica el estado por defecto
}
```

### 7.4 Tests Independientes

```java
@BeforeEach
void setUp() {
    // Limpiar estado antes de cada test
    repository.deleteAll();
}
```

### 7.5 Usar Mocks Apropiadamente

```java
// ✅ Unitario: Mock todas las dependencias
@Mock
private PedidoRepository repository;

// ✅ Integración: Usa componentes reales
@Autowired
private PedidoRepository repository;
```

### 7.6 Tests Legibles

```java
// ✅ Assertions claras
assertEquals("PENDIENTE", pedido.getEstado(), 
    "El estado inicial debe ser PENDIENTE");

// ✅ Variables con nombres significativos
Pedido pedidoConDosProductos = ...
Pedido pedidoSinDetalles = ...
```

---

## 8. Comandos Útiles

### Compilar sin tests
```powershell
.\mvnw.cmd compile -DskipTests
```

### Limpiar y ejecutar tests
```powershell
.\mvnw.cmd clean test
```

### Ver solo fallos
```powershell
.\mvnw.cmd test | Select-String "FAILURE"
```

### Ejecutar con logs detallados
```powershell
.\mvnw.cmd test -X
```

---

## 9. Solución de Problemas

### Problema: Tests fallan por conexión a BD

**Solución:** Verifica que uses el perfil `test`:
```java
@ActiveProfiles("test")  // Usa H2 en memoria
```

### Problema: Tests lentos

**Solución:** 
- Usa `@WebMvcTest` en lugar de `@SpringBootTest` cuando sea posible
- Usa `@DataJpaTest` para tests de repositorio
- Evita `@SpringBootTest` en tests unitarios

### Problema: Mocks no funcionan

**Solución:**
```java
// Verifica que uses @ExtendWith(MockitoExtension.class)
@ExtendWith(MockitoExtension.class)
class MiTest {
    @Mock
    private MiDependencia dependencia;
    
    @InjectMocks
    private MiServicio servicio;  // Inyecta los mocks
}
```

---

## 10. Próximos Pasos

Para mejorar aún más las pruebas:

1. **✅ Agregar tests de performance** - Medir tiempos de respuesta
2. **✅ Agregar tests de seguridad** - Validar autenticación/autorización
3. **✅ Agregar tests de carga** - Usar JMeter o Gatling
4. **✅ CI/CD** - Integrar tests en pipeline de GitHub Actions
5. **✅ Mutation Testing** - Usar PIT para validar calidad de tests

---

## Conclusión

El microservicio cuenta con una suite completa de 45+ tests que cubren:

- ✅ **Lógica de negocio** (Service)
- ✅ **API REST** (Controller)
- ✅ **Persistencia** (Repository)
- ✅ **Flujo completo** (Integration)

**Ejecuta los tests frecuentemente** para asegurar la calidad del código! 🚀

```powershell
.\mvnw.cmd test
```
