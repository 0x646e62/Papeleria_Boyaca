package direccionesenvio.domain.service;

import direccionesenvio.domain.model.DireccionEnvio;
import direccionesenvio.domain.repository.DireccionEnvioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DireccionEnvioService {

    private final DireccionEnvioRepository direccionEnvioRepository;

    @Transactional
    public DireccionEnvio crear(DireccionEnvio direccionEnvio) {
        if (direccionEnvio.getDireccion() == null || direccionEnvio.getDireccion().isBlank()) {
            throw new RuntimeException("La dirección es obligatoria");
        }
        if (direccionEnvio.getIdUsuario() == null) {
            throw new RuntimeException("El ID de usuario es obligatorio");
        }
        // Set activo to true by default if not specified
        if (direccionEnvio.getActivo() == null) {
            direccionEnvio.setActivo(true);
        }
        return direccionEnvioRepository.save(direccionEnvio);
    }

    @Transactional
    public DireccionEnvio actualizar(Integer id, DireccionEnvio direccionEnvio) {
        if (!direccionEnvioRepository.existsById(id)) {
            throw new RuntimeException("Dirección de envío no encontrada con ID: " + id);
        }
        if (direccionEnvio.getDireccion() == null || direccionEnvio.getDireccion().isBlank()) {
            throw new RuntimeException("La dirección es obligatoria");
        }
        if (direccionEnvio.getIdUsuario() == null) {
            throw new RuntimeException("El ID de usuario es obligatorio");
        }
        direccionEnvio.setIdDireccion(id);
        return direccionEnvioRepository.save(direccionEnvio);
    }

    @Transactional(readOnly = true)
    public DireccionEnvio obtenerPorId(Integer id) {
        return direccionEnvioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Dirección de envío no encontrada con ID: " + id));
    }

    @Transactional(readOnly = true)
    public List<DireccionEnvio> obtenerTodas() {
        return direccionEnvioRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<DireccionEnvio> obtenerPorUsuario(Integer idUsuario) {
        if (idUsuario == null) {
            throw new RuntimeException("El ID de usuario es obligatorio");
        }
        return direccionEnvioRepository.findByIdUsuario(idUsuario);
    }

    @Transactional(readOnly = true)
    public List<DireccionEnvio> obtenerActivas() {
        return direccionEnvioRepository.findByActivo(true);
    }

    @Transactional(readOnly = true)
    public List<DireccionEnvio> obtenerPorUsuarioYActivo(Integer idUsuario, Boolean activo) {
        if (idUsuario == null) {
            throw new RuntimeException("El ID de usuario es obligatorio");
        }
        if (activo == null) {
            throw new RuntimeException("El estado activo es obligatorio");
        }
        return direccionEnvioRepository.findByIdUsuarioAndActivo(idUsuario, activo);
    }

    @Transactional
    public void eliminar(Integer id) {
        if (!direccionEnvioRepository.existsById(id)) {
            throw new RuntimeException("Dirección de envío no encontrada con ID: " + id);
        }
        direccionEnvioRepository.deleteById(id);
    }
}
