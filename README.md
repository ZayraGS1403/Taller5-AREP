# Property Management System - Taller 5 AREP

## Project Summary

The **Property Management System** is a full-stack web application built with Spring Boot and modern web technologies that allows users to manage real estate properties through a complete CRUD (Create, Read, Update, Delete) interface. The system provides an intuitive web interface for property management with advanced search and filtering capabilities.

### Main Functionality
- ✅ **Complete CRUD Operations** for properties
- ✅ **Advanced Search & Filtering** (by price, size, address)
- ✅ **Real-time Validation** on both frontend and backend
- ✅ **Responsive Web Interface** with professional coffee-themed design
- ✅ **Paginated Results** for better user experience
- ✅ **Docker Containerization** for easy deployment
- ✅ **Cloud Database Integration** with MySQL

### Video Demonstration
[![Property Management System Demo](https://img.youtube.com/vi/PiHrsHxLTxg/0.jpg)](https://youtu.be/PiHrsHxLTxg)

**Watch the complete system demonstration:** [https://youtu.be/PiHrsHxLTxg](https://youtu.be/PiHrsHxLTxg)

---

## System Architecture

### Architecture Overview
The system follows a **3-tier architecture pattern** with clear separation of concerns:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (HTML/CSS/JS) │◄──►│   (Spring Boot) │◄──►│   (MySQL)       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Component Details

#### Frontend Layer
- **Technology**: HTML, CSS, JavaScript
- **Features**: 
  - Real-time form validation
  - AJAX communication using Fetch API
  - Dynamic content rendering
  - Client-side pagination
- **Files**: `index.html`, `style.css`, `script.js`

#### Backend Layer
- **Technology**: Spring Boot 3.5.6, Java 21
- **Architecture Pattern**: MVC
- **Features**:
  - RESTful API endpoints
  - Input validation and error handling
  - JPA/Hibernate for ORM
  - Cross-Origin Resource Sharing (CORS) enabled
- **Port**: 8080

#### Database Layer
- **Technology**: MySQL 8.0
- **Hosting**: AWS RDS / Cloud Database
- **Features**:
  - ACID transactions
  - Connection pooling with HikariCP
  - Auto-increment primary keys

### Data Flow
1. **User Interaction** → Frontend captures user input
2. **HTTP Request** → JavaScript sends API calls to backend
3. **Business Logic** → Spring Boot processes requests
4. **Data Persistence** → JPA/Hibernate manages database operations
5. **Response** → JSON data returns through the same path

---

## Class Design

### Core Classes Overview

#### Entity Layer
```java
@Entity
@Table(name = "properties")
public class Property {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    
    @Column(name = "address", length = 100, nullable = false)
    private String address;
    
    @Column(name = "price", precision = 10, scale = 2, nullable = false)
    private BigDecimal price;
    
    @Column(name = "size", precision = 10, scale = 2, nullable = false)
    private BigDecimal size;
    
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;
}
```

#### Repository Layer
```java
@Repository
public interface PropertyRepository extends JpaRepository<Property, Integer> {
    List<Property> findByPriceBetween(BigDecimal minPrice, BigDecimal maxPrice);
    List<Property> findByAddressContainingIgnoreCase(String address);
    List<Property> findBySizeGreaterThanEqual(BigDecimal minSize);
    
    @Query("SELECT p FROM Property p WHERE p.price <= :maxPrice")
    List<Property> findByMaxPrice(@Param("maxPrice") BigDecimal maxPrice);
}
```

#### Service Layer
```java
@Service
public class PropertyService {
    @Autowired
    private PropertyRepository propertyRepository;
    
    // CRUD Operations
    public Property createProperty(Property property);
    public List<Property> getAllProperties();
    public Optional<Property> getPropertyById(Integer id);
    public Property updateProperty(Integer id, Property propertyDetails);
    public boolean deleteProperty(Integer id);
    
    // Search Operations
    public List<Property> getPropertiesByPriceRange(BigDecimal minPrice, BigDecimal maxPrice);
    public List<Property> getPropertiesByAddress(String address);
}
```

#### Controller Layer
```java
@RestController
@RequestMapping("/api/properties")
@CrossOrigin(origins = "*")
public class PropertyController {
    @Autowired
    private PropertyService propertyService;
    
    @PostMapping
    public ResponseEntity<?> createProperty(@RequestBody Property property);
    
    @GetMapping
    public ResponseEntity<List<Property>> getAllProperties();
    
    @GetMapping("/{id}")
    public ResponseEntity<Property> getPropertyById(@PathVariable Integer id);
    
    @PutMapping("/{id}")
    public ResponseEntity<?> updateProperty(@PathVariable Integer id, @RequestBody Property property);
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProperty(@PathVariable Integer id);
}
```

### Class Relationship Diagram
```
┌──────────────────┐
│ PropertyController│
└─────────┬────────┘
          │ @Autowired
          ▼
┌──────────────────┐
│  PropertyService │
└─────────┬────────┘
          │ @Autowired
          ▼
┌──────────────────┐
│PropertyRepository│
└─────────┬────────┘
          │ JPA
          ▼
┌──────────────────┐
│    Property      │
└──────────────────┘
```

---

## Deployment Instructions

### Prerequisites
- Java 21+
- Maven 3.6+
- Docker Desktop
- Git
- AWS Account (optional, for cloud deployment)

### Local Development Setup

#### 1. Clone the Repository
```bash
git clone <repository-url>
cd Taller5
```

#### 2. Build the Application
```bash
mvn clean compile
mvn clean package
```

#### 3. Run Locally
```bash
mvn spring-boot:run
```
Access: `http://localhost:8080`

### Docker Deployment

#### 1. Build Docker Image
```bash
docker build -t zayrags1403/backend:latest .
```

#### 2. Push to Docker Hub
```bash
docker login
docker push zayrags1403/backend:latest
```

#### 3. Run Container Locally
```bash
docker run -p 8080:8080 --name property-backend zayrags1403/backend:latest
```

#### AWS EC2

1. **Launch EC2 Instance**
   - AMI: Amazon Linux 2
   - Instance Type: t2.micro (Free Tier)
   - Security Group: Allow ports 22, 80, 8080

2. **Install Docker on EC2**
   ```bash
   sudo yum update -y
   sudo yum install docker -y
   sudo service docker start
   sudo usermod -a -G docker ec2-user
   ```

3. **Deploy Application**
   ```bash
   docker pull zayrags1403/backend:latest
   docker run -d -p 8080:8080 --name property-app zayrags1403/backend:latest
   ```

### Database Configuration

The application is configured to connect to a cloud MySQL database:
- **Host**: `107.21.55.76:3306`
- **Database**: `propiertiesDB`
- **Username**: `zayra`
- **Connection Pool**: HikariCP

---

## Screenshots

### Add new property
![Main Interface](src/main/resources/static/images/1.png)


### Property created
![Create Property](src/main/resources/static/images/2.png)


### Property deleting
![Property List](src/main/resources/static/images/3.png)

### Property deleted correctly
![Search Filters](src/main/resources/static/images/4.png)

### Edit Property Interface
![Property Details](src/main/resources/static/images/5.png)


### Edit Property Interface
![Edit Property](src/main/resources/static/images/6.png)

### The changes applied correctly
![Delete Confirmation](src/main/resources/static/images/7.png)


### Search filters by address
![Mobile View](src/main/resources/static/images/8.png)


### Search filters by minimum price
![Success Message](src/main/resources/static/images/9.png)


### Search filters by maximum price
![Empty State](src/main/resources/static/images/10.png)


### Search filters by minimum size
![Loading State](src/main/resources/static/images/11.png)


### EC2 instances in AWS
![Form Validation](src/main/resources/static/images/12.png)
