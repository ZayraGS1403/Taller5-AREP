CREATE TABLE properties (
    id INT AUTO_INCREMENT PRIMARY KEY,
    address VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    size DECIMAL(10, 2) NOT NULL,
    description TEXT
);