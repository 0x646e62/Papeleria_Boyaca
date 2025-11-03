package direccionesenvio.infrastructure.persistence;

import direccionesenvio.domain.model.DireccionEnvio;
import direccionesenvio.domain.repository.DireccionEnvioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class DireccionEnvioRepositoryImpl implements DireccionEnvioRepository {

    private final DireccionEnvioJpaRepository jpaRepository;

    @Override
    public DireccionEnvio save(DireccionEnvio direccionEnvio) {
        return jpaRepository.save(direccionEnvio);
    }

    @Override
    public Optional<DireccionEnvio> findById(Integer id) {
        return jpaRepository.findById(id);
    }

    @Override
    public List<DireccionEnvio> findAll() {
        return jpaRepository.findAll();
    }

    @Override
    public List<DireccionEnvio> findByIdUsuario(Integer idUsuario) {
        return jpaRepository.findByIdUsuario(idUsuario);
    }

    @Override
    public List<DireccionEnvio> findByActivo(Boolean activo) {
        return jpaRepository.findByActivo(activo);
    }

    @Override
    public List<DireccionEnvio> findByIdUsuarioAndActivo(Integer idUsuario, Boolean activo) {
        return jpaRepository.findByIdUsuarioAndActivo(idUsuario, activo);
    }

    @Override
    public void deleteById(Integer id) {
        jpaRepository.deleteById(id);
    }

    @Override
    public boolean existsById(Integer id) {
        return jpaRepository.existsById(id);
    }
}
