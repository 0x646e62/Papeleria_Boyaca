package direccionesenvio.infrastructure.rest;

import com.fasterxml.jackson.databind.ObjectMapper;
import direccionesenvio.domain.model.DireccionEnvio;
import direccionesenvio.domain.service.DireccionEnvioService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@WithMockUser
class DireccionEnvioControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private DireccionEnvioService direccionEnvioService;

    private DireccionEnvio direccionEnvio;

    @BeforeEach
    void setUp() {
        direccionEnvio = DireccionEnvio.builder()
                .idDireccion(1)
                .idUsuario(100)
                .direccion("Calle 123")
                .ciudad("Bogotá")
                .pais("Colombia")
                .codigoPostal("110111")
                .activo(true)
                .build();
    }

    @Test
    void testCrearDireccionEnvio() throws Exception {
        when(direccionEnvioService.crear(any(DireccionEnvio.class))).thenReturn(direccionEnvio);

        mockMvc.perform(post("/api/direcciones-envio")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(direccionEnvio))
                        .with(csrf()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idDireccion").value(1))
                .andExpect(jsonPath("$.direccion").value("Calle 123"))
                .andExpect(jsonPath("$.ciudad").value("Bogotá"));

        verify(direccionEnvioService, times(1)).crear(any(DireccionEnvio.class));
    }

    @Test
    void testCrearDireccionEnvioConError() throws Exception {
        when(direccionEnvioService.crear(any(DireccionEnvio.class)))
                .thenThrow(new RuntimeException("Error al crear"));

        mockMvc.perform(post("/api/direcciones-envio")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(direccionEnvio))
                        .with(csrf()))
                .andExpect(status().isBadRequest());

        verify(direccionEnvioService, times(1)).crear(any(DireccionEnvio.class));
    }

    @Test
    void testActualizarDireccionEnvio() throws Exception {
        when(direccionEnvioService.actualizar(eq(1), any(DireccionEnvio.class))).thenReturn(direccionEnvio);

        mockMvc.perform(put("/api/direcciones-envio/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(direccionEnvio))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.idDireccion").value(1))
                .andExpect(jsonPath("$.direccion").value("Calle 123"));

        verify(direccionEnvioService, times(1)).actualizar(eq(1), any(DireccionEnvio.class));
    }

    @Test
    void testActualizarDireccionEnvioNoEncontrada() throws Exception {
        when(direccionEnvioService.actualizar(eq(999), any(DireccionEnvio.class)))
                .thenThrow(new RuntimeException("No encontrada"));

        mockMvc.perform(put("/api/direcciones-envio/999")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(direccionEnvio))
                        .with(csrf()))
                .andExpect(status().isNotFound());

        verify(direccionEnvioService, times(1)).actualizar(eq(999), any(DireccionEnvio.class));
    }

    @Test
    void testObtenerPorId() throws Exception {
        when(direccionEnvioService.obtenerPorId(1)).thenReturn(direccionEnvio);

        mockMvc.perform(get("/api/direcciones-envio/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.idDireccion").value(1))
                .andExpect(jsonPath("$.direccion").value("Calle 123"))
                .andExpect(jsonPath("$.ciudad").value("Bogotá"));

        verify(direccionEnvioService, times(1)).obtenerPorId(1);
    }

    @Test
    void testObtenerPorIdNoEncontrado() throws Exception {
        when(direccionEnvioService.obtenerPorId(999))
                .thenThrow(new RuntimeException("No encontrada"));

        mockMvc.perform(get("/api/direcciones-envio/999"))
                .andExpect(status().isNotFound());

        verify(direccionEnvioService, times(1)).obtenerPorId(999);
    }

    @Test
    void testObtenerTodas() throws Exception {
        List<DireccionEnvio> direcciones = Arrays.asList(direccionEnvio);
        when(direccionEnvioService.obtenerTodas()).thenReturn(direcciones);

        mockMvc.perform(get("/api/direcciones-envio"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].idDireccion").value(1))
                .andExpect(jsonPath("$[0].direccion").value("Calle 123"));

        verify(direccionEnvioService, times(1)).obtenerTodas();
    }

    @Test
    void testObtenerPorUsuario() throws Exception {
        List<DireccionEnvio> direcciones = Arrays.asList(direccionEnvio);
        when(direccionEnvioService.obtenerPorUsuario(100)).thenReturn(direcciones);

        mockMvc.perform(get("/api/direcciones-envio/usuario/100"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].idUsuario").value(100))
                .andExpect(jsonPath("$[0].direccion").value("Calle 123"));

        verify(direccionEnvioService, times(1)).obtenerPorUsuario(100);
    }

    @Test
    void testObtenerActivas() throws Exception {
        List<DireccionEnvio> direcciones = Arrays.asList(direccionEnvio);
        when(direccionEnvioService.obtenerActivas()).thenReturn(direcciones);

        mockMvc.perform(get("/api/direcciones-envio/activas"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].activo").value(true));

        verify(direccionEnvioService, times(1)).obtenerActivas();
    }

    @Test
    void testEliminar() throws Exception {
        doNothing().when(direccionEnvioService).eliminar(1);

        mockMvc.perform(delete("/api/direcciones-envio/1")
                        .with(csrf()))
                .andExpect(status().isNoContent());

        verify(direccionEnvioService, times(1)).eliminar(1);
    }

    @Test
    void testEliminarNoEncontrada() throws Exception {
        doThrow(new RuntimeException("No encontrada")).when(direccionEnvioService).eliminar(999);

        mockMvc.perform(delete("/api/direcciones-envio/999")
                        .with(csrf()))
                .andExpect(status().isNotFound());

        verify(direccionEnvioService, times(1)).eliminar(999);
    }
}
