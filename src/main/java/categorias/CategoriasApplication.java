package categorias;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = {"categorias", "productos"})
@EntityScan(basePackages = {"categorias.infrastructure.persistence.entity",
                            "productos.infrastructure.persistence.entity"})
@EnableJpaRepositories(basePackages = {"categorias.infrastructure.persistence",
                                       "productos.infrastructure.persistence"})
public class CategoriasApplication {

    public static void main(String[] args) {
        SpringApplication.run(CategoriasApplication.class, args);
    }

}

