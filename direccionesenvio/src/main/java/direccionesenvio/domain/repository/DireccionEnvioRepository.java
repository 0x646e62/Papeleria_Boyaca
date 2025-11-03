package direccionesenvio.domain.repository;

import direccionesenvio.domain.model.DireccionEnvio;
import java.util.List;
import java.util.Optional;

public interface DireccionEnvioRepository {
    DireccionEnvio save(DireccionEnvio direccionEnvio);
    Optional<DireccionEnvio> findById(Integer id);
    List<DireccionEnvio> findAll();
    List<DireccionEnvio> findByIdUsuario(Integer idUsuario);
    List<DireccionEnvio> findByActivo(Boolean activo);
    List<DireccionEnvio> findByIdUsuarioAndActivo(Integer idUsuario, Boolean activo);
    void deleteById(Integer id);
    boolean existsById(Integer id);
}
