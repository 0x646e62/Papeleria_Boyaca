package categorias.domain.repository;

import categorias.domain.model.Categoria;
import java.util.List;
import java.util.Optional;

public interface CategoriaRepository {
    Categoria save(Categoria categoria);
    Optional<Categoria> findById(Integer id);
    List<Categoria> findAll();
    List<Categoria> findByActivo(Boolean activo);
    void deleteById(Integer id);
    boolean existsById(Integer id);
}

