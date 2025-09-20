package co.escuelaing.taller5.service;

import co.escuelaing.taller5.entity.Property;
import co.escuelaing.taller5.repository.PropertyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class PropertyService {

    @Autowired
    private PropertyRepository propertyRepository;

    // Crear una nueva propiedad
    public Property createProperty(Property property) {
        return propertyRepository.save(property);
    }

    // Obtener todas las propiedades
    public List<Property> getAllProperties() {
        return propertyRepository.findAll();
    }

    // Obtener propiedad por ID
    public Optional<Property> getPropertyById(Integer id) {
        return propertyRepository.findById(id);
    }

    // Actualizar propiedad
    public Property updateProperty(Integer id, Property propertyDetails) {
        Optional<Property> optionalProperty = propertyRepository.findById(id);
        
        if (optionalProperty.isPresent()) {
            Property property = optionalProperty.get();
            property.setAddress(propertyDetails.getAddress());
            property.setPrice(propertyDetails.getPrice());
            property.setSize(propertyDetails.getSize());
            property.setDescription(propertyDetails.getDescription());
            return propertyRepository.save(property);
        }
        
        return null; // O lanzar una excepción personalizada
    }

    // Eliminar propiedad
    public boolean deleteProperty(Integer id) {
        if (propertyRepository.existsById(id)) {
            propertyRepository.deleteById(id);
            return true;
        }
        return false;
    }

    // Métodos adicionales usando las consultas del repositorio
    
    // Buscar propiedades por rango de precio
    public List<Property> getPropertiesByPriceRange(BigDecimal minPrice, BigDecimal maxPrice) {
        return propertyRepository.findByPriceBetween(minPrice, maxPrice);
    }

    // Buscar propiedades por dirección
    public List<Property> getPropertiesByAddress(String address) {
        return propertyRepository.findByAddressContainingIgnoreCase(address);
    }

    // Buscar propiedades por tamaño mínimo
    public List<Property> getPropertiesByMinSize(BigDecimal minSize) {
        return propertyRepository.findBySizeGreaterThanEqual(minSize);
    }

    // Buscar propiedades por precio máximo
    public List<Property> getPropertiesByMaxPrice(BigDecimal maxPrice) {
        return propertyRepository.findByMaxPrice(maxPrice);
    }
}