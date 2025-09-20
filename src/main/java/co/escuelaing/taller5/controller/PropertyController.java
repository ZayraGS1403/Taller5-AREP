package co.escuelaing.taller5.controller;

import co.escuelaing.taller5.entity.Property;
import co.escuelaing.taller5.service.PropertyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/properties")
@CrossOrigin(origins = "*")
public class PropertyController {

    @Autowired
    private PropertyService propertyService;

    // CREATE - Crear una nueva propiedad
    @PostMapping
    public ResponseEntity<?> createProperty(@RequestBody Property property) {
        try {
            // Validaciones básicas
            if (property.getAddress() == null || property.getAddress().trim().isEmpty()) {
                return new ResponseEntity<>("La dirección es obligatoria", HttpStatus.BAD_REQUEST);
            }
            if (property.getPrice() == null || property.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
                return new ResponseEntity<>("El precio debe ser mayor a 0", HttpStatus.BAD_REQUEST);
            }
            if (property.getSize() == null || property.getSize().compareTo(BigDecimal.ZERO) <= 0) {
                return new ResponseEntity<>("El tamaño debe ser mayor a 0", HttpStatus.BAD_REQUEST);
            }
            if (property.getAddress().length() > 100) {
                return new ResponseEntity<>("La dirección no puede exceder 100 caracteres", HttpStatus.BAD_REQUEST);
            }
            
            // Limpiar datos
            property.setAddress(property.getAddress().trim());
            if (property.getDescription() != null) {
                property.setDescription(property.getDescription().trim());
            }
            
            Property savedProperty = propertyService.createProperty(property);
            return new ResponseEntity<>(savedProperty, HttpStatus.CREATED);
        } catch (Exception e) {
            return new ResponseEntity<>("Error interno del servidor: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping
    public ResponseEntity<List<Property>> getAllProperties() {
        try {
            List<Property> properties = propertyService.getAllProperties();
            
            if (properties.isEmpty()) {
                return new ResponseEntity<>(HttpStatus.NO_CONTENT);
            }
            
            return new ResponseEntity<>(properties, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Property> getPropertyById(@PathVariable("id") Integer id) {
        Optional<Property> propertyData = propertyService.getPropertyById(id);

        if (propertyData.isPresent()) {
            return new ResponseEntity<>(propertyData.get(), HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    // UPDATE - Actualizar propiedad
    @PutMapping("/{id}")
    public ResponseEntity<?> updateProperty(@PathVariable("id") Integer id, @RequestBody Property property) {
        try {
            // Validar que el ID sea válido
            if (id == null || id <= 0) {
                return new ResponseEntity<>("ID inválido", HttpStatus.BAD_REQUEST);
            }
            
            // Validaciones básicas
            if (property.getAddress() == null || property.getAddress().trim().isEmpty()) {
                return new ResponseEntity<>("La dirección es obligatoria", HttpStatus.BAD_REQUEST);
            }
            if (property.getPrice() == null || property.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
                return new ResponseEntity<>("El precio debe ser mayor a 0", HttpStatus.BAD_REQUEST);
            }
            if (property.getSize() == null || property.getSize().compareTo(BigDecimal.ZERO) <= 0) {
                return new ResponseEntity<>("El tamaño debe ser mayor a 0", HttpStatus.BAD_REQUEST);
            }
            if (property.getAddress().length() > 100) {
                return new ResponseEntity<>("La dirección no puede exceder 100 caracteres", HttpStatus.BAD_REQUEST);
            }
            
            // Limpiar datos
            property.setAddress(property.getAddress().trim());
            if (property.getDescription() != null) {
                property.setDescription(property.getDescription().trim());
            }
            
            Property updatedProperty = propertyService.updateProperty(id, property);
            
            if (updatedProperty != null) {
                return new ResponseEntity<>(updatedProperty, HttpStatus.OK);
            } else {
                return new ResponseEntity<>("Propiedad no encontrada", HttpStatus.NOT_FOUND);
            }
        } catch (Exception e) {
            return new ResponseEntity<>("Error interno del servidor: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // DELETE - Eliminar propiedad
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProperty(@PathVariable("id") Integer id) {
        try {
            // Validar que el ID sea válido
            if (id == null || id <= 0) {
                return new ResponseEntity<>("ID inválido", HttpStatus.BAD_REQUEST);
            }
            
            boolean deleted = propertyService.deleteProperty(id);
            
            if (deleted) {
                return new ResponseEntity<>("Propiedad eliminada exitosamente", HttpStatus.NO_CONTENT);
            } else {
                return new ResponseEntity<>("Propiedad no encontrada", HttpStatus.NOT_FOUND);
            }
        } catch (Exception e) {
            return new ResponseEntity<>("Error interno del servidor: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/price")
    public ResponseEntity<List<Property>> getPropertiesByPriceRange(
            @RequestParam("min") BigDecimal minPrice,
            @RequestParam("max") BigDecimal maxPrice) {
        try {
            List<Property> properties = propertyService.getPropertiesByPriceRange(minPrice, maxPrice);
            return new ResponseEntity<>(properties, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/address/{address}")
    public ResponseEntity<List<Property>> getPropertiesByAddress(@PathVariable("address") String address) {
        try {
            List<Property> properties = propertyService.getPropertiesByAddress(address);
            return new ResponseEntity<>(properties, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/size/{minSize}")
    public ResponseEntity<List<Property>> getPropertiesByMinSize(@PathVariable("minSize") BigDecimal minSize) {
        try {
            List<Property> properties = propertyService.getPropertiesByMinSize(minSize);
            return new ResponseEntity<>(properties, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/maxprice/{maxPrice}")
    public ResponseEntity<List<Property>> getPropertiesByMaxPrice(@PathVariable("maxPrice") BigDecimal maxPrice) {
        try {
            List<Property> properties = propertyService.getPropertiesByMaxPrice(maxPrice);
            return new ResponseEntity<>(properties, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}