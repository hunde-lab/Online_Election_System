-- Create database
CREATE DATABASE IF NOT EXISTS election_system;
USE election_system;

-- Voters table
CREATE TABLE voters (
    id INT PRIMARY KEY AUTO_INCREMENT,
    fayda_id VARCHAR(50) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    has_voted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_fayda_id (fayda_id),
    INDEX idx_has_voted (has_voted)
);

-- Parties table
CREATE TABLE parties (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) UNIQUE NOT NULL,
    symbol VARCHAR(50) NOT NULL,
    leader VARCHAR(100) NOT NULL,
    founded_year INT,
    description TEXT,
    color_code VARCHAR(7) DEFAULT '#000000',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Votes table (anonymized)
CREATE TABLE votes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    party_id INT NOT NULL,
    voter_id INT NOT NULL,
    vote_hash VARCHAR(255) UNIQUE NOT NULL,
    voted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (party_id) REFERENCES parties(id) ON DELETE CASCADE,
    FOREIGN KEY (voter_id) REFERENCES voters(id) ON DELETE CASCADE,
    INDEX idx_party_id (party_id),
    INDEX idx_voted_at (voted_at)
);

-- Admins table
CREATE TABLE admins (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('super_admin', 'admin') DEFAULT 'admin',
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Election status table
CREATE TABLE election_status (
    id INT PRIMARY KEY AUTO_INCREMENT,
    status ENUM('OPEN', 'CLOSED') DEFAULT 'CLOSED',
    updated_by INT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (updated_by) REFERENCES admins(id)
);

-- Insert default admin (password: Admin@123 - will be hashed by the application)
-- Note: This is just a placeholder, the actual password will be hashed when the app runs
INSERT INTO admins (username, email, password_hash, role) VALUES 
('admin', 'admin@election.com', '$2a$10$YourHashedPasswordHere', 'super_admin');

-- Insert sample parties
INSERT INTO parties (name, symbol, leader, founded_year, description, color_code) VALUES
('Democratic Party', 'dem-logo.png', 'John Smith', 1990, 'For the people, by the people', '#1E88E5'),
('Progressive Alliance', 'prog-logo.png', 'Sarah Johnson', 1995, 'Progress through unity', '#43A047'),
('People''s Choice', 'people-logo.png', 'Michael Brown', 2000, 'Your voice matters', '#FB8C00'),
('Reform Party', 'reform-logo.png', 'Emily Davis', 2005, 'Reform for better future', '#E53935');

-- Insert sample voters (for testing)
INSERT INTO voters (fayda_id, full_name, date_of_birth, has_voted) VALUES
('FAYDA001', 'Test Voter 1', '1990-01-01', FALSE),
('FAYDA002', 'Test Voter 2', '1995-05-15', FALSE),
('FAYDA003', 'Test Voter 3', '1988-12-20', FALSE);

-- Initialize election status as CLOSED
INSERT INTO election_status (status) VALUES ('CLOSED');