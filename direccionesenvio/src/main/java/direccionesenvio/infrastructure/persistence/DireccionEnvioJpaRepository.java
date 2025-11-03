package direccionesenvio.infrastructure.persistence;

import direccionesenvio.domain.model.DireccionEnvio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DireccionEnvioJpaRepository extends JpaRepository<DireccionEnvio, Integer> {
    List<DireccionEnvio> findByIdUsuario(Integer idUsuario);
    List<DireccionEnvio> findByActivo(Boolean activo);
    List<DireccionEnvio> findByIdUsuarioAndActivo(Integer idUsuario, Boolean activo);
}
