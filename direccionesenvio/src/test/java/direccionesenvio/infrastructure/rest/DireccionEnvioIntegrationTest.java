package direccionesenvio.infrastructure.rest;

import com.fasterxml.jackson.databind.ObjectMapper;
import direccionesenvio.domain.model.DireccionEnvio;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
@WithMockUser
class DireccionEnvioIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private DireccionEnvio direccionEnvio;

    @BeforeEach
    void setUp() {
        direccionEnvio = DireccionEnvio.builder()
                .idUsuario(100)
                .direccion("Calle 123")
                .ciudad("Bogotá")
                .pais("Colombia")
                .codigoPostal("110111")
                .activo(true)
                .build();
    }

    @Test
    void testCrearYObtenerDireccionEnvio() throws Exception {
        String response = mockMvc.perform(post("/api/direcciones-envio")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(direccionEnvio))
                        .with(csrf()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idDireccion").exists())
                .andExpect(jsonPath("$.direccion").value("Calle 123"))
                .andReturn().getResponse().getContentAsString();

        DireccionEnvio creada = objectMapper.readValue(response, DireccionEnvio.class);

        mockMvc.perform(get("/api/direcciones-envio/" + creada.getIdDireccion()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.idDireccion").value(creada.getIdDireccion()))
                .andExpect(jsonPath("$.direccion").value("Calle 123"));
    }

    @Test
    void testActualizarDireccionEnvio() throws Exception {
        String response = mockMvc.perform(post("/api/direcciones-envio")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(direccionEnvio))
                        .with(csrf()))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        DireccionEnvio creada = objectMapper.readValue(response, DireccionEnvio.class);
        creada.setCiudad("Medellín");

        mockMvc.perform(put("/api/direcciones-envio/" + creada.getIdDireccion())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(creada))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ciudad").value("Medellín"));
    }

    @Test
    void testObtenerTodasLasDirecciones() throws Exception {
        mockMvc.perform(post("/api/direcciones-envio")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(direccionEnvio))
                        .with(csrf()))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/direcciones-envio"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].direccion").value("Calle 123"));
    }

    @Test
    void testObtenerPorUsuario() throws Exception {
        mockMvc.perform(post("/api/direcciones-envio")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(direccionEnvio))
                        .with(csrf()))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/direcciones-envio/usuario/100"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].idUsuario").value(100));
    }

    @Test
    void testObtenerActivas() throws Exception {
        mockMvc.perform(post("/api/direcciones-envio")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(direccionEnvio))
                        .with(csrf()))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/direcciones-envio/activas"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].activo").value(true));
    }

    @Test
    void testEliminarDireccionEnvio() throws Exception {
        String response = mockMvc.perform(post("/api/direcciones-envio")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(direccionEnvio))
                        .with(csrf()))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        DireccionEnvio creada = objectMapper.readValue(response, DireccionEnvio.class);

        mockMvc.perform(delete("/api/direcciones-envio/" + creada.getIdDireccion())
                        .with(csrf()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/direcciones-envio/" + creada.getIdDireccion()))
                .andExpect(status().isNotFound());
    }

    @Test
    void testCrearDireccionEnvioSinDireccionRequerida() throws Exception {
        DireccionEnvio direccionInvalida = DireccionEnvio.builder()
                .idUsuario(100)
                .ciudad("Bogotá")
                .build();

        mockMvc.perform(post("/api/direcciones-envio")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(direccionInvalida))
                        .with(csrf()))
                .andExpect(status().isBadRequest());
    }

    @Test
    void testActualizarDireccionEnvioNoExistente() throws Exception {
        mockMvc.perform(put("/api/direcciones-envio/999")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(direccionEnvio))
                        .with(csrf()))
                .andExpect(status().isNotFound());
    }
}
