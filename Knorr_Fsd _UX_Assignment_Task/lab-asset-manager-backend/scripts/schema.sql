-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS lab_asset_manager;
USE lab_asset_manager;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    firstName VARCHAR(100) NOT NULL,
    lastName VARCHAR(100) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    isActive BOOLEAN DEFAULT true,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create assets table
CREATE TABLE IF NOT EXISTS assets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    status ENUM('available', 'reserved', 'maintenance', 'retired') DEFAULT 'available',
    location VARCHAR(255),
    serialNumber VARCHAR(255) UNIQUE,
    purchaseDate DATE,
    warrantyExpiry DATE,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create reservations table
CREATE TABLE IF NOT EXISTS reservations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    assetId INT NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    status ENUM('pending', 'approved', 'rejected', 'completed', 'cancelled') DEFAULT 'pending',
    purpose TEXT,
    notes TEXT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (assetId) REFERENCES assets(id) ON DELETE CASCADE
);

-- Insert some sample assets
INSERT INTO assets (name, description, category, status, location, serialNumber, purchaseDate) VALUES
('Laptop Dell XPS 13', 'High-performance laptop for development work', 'Electronics', 'available', 'Lab A', 'DLX001', '2024-01-15'),
('Microscope Olympus', 'Professional microscope for research', 'Equipment', 'available', 'Lab B', 'OLY001', '2024-02-10'),
('Projector Epson', 'HD projector for presentations', 'Electronics', 'available', 'Conference Room', 'EPS001', '2024-01-20'),
('Lab Bench', 'Standard laboratory workbench', 'Furniture', 'available', 'Lab C', 'LB001', '2024-01-05'),
('Centrifuge', 'High-speed centrifuge for sample processing', 'Equipment', 'maintenance', 'Lab A', 'CF001', '2023-12-15');

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_assets_status ON assets(status);
CREATE INDEX idx_reservations_user ON reservations(userId);
CREATE INDEX idx_reservations_asset ON reservations(assetId);
CREATE INDEX idx_reservations_dates ON reservations(startDate, endDate);
