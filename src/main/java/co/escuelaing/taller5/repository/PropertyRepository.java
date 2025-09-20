package co.escuelaing.taller5.repository;

import co.escuelaing.taller5.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface PropertyRepository extends JpaRepository<Property, Integer> {
    
    List<Property> findByPriceBetween(BigDecimal minPrice, BigDecimal maxPrice);
    
    List<Property> findByAddressContainingIgnoreCase(String address);
    
    List<Property> findBySizeGreaterThanEqual(BigDecimal minSize);
    

    @Query("SELECT p FROM Property p WHERE p.price <= :maxPrice")
    List<Property> findByMaxPrice(@Param("maxPrice") BigDecimal maxPrice);
}