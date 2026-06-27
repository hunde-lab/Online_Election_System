const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function setupXAMPPDatabase() {
    console.log('🔧 Setting up database for XAMPP...');
    
    let connection;
    
    try {
        // Connect to MySQL (no password for XAMPP)
        connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',  // No password for XAMPP
            multipleStatements: true
        });

        console.log('✅ Connected to XAMPP MySQL');

        // Create database
        await connection.query('CREATE DATABASE IF NOT EXISTS election_system');
        console.log('✅ Database "election_system" created or already exists');

        // Use the database
        await connection.query('USE election_system');

        // Read schema file
        const schemaPath = path.join(__dirname, '../database/schema.sql');
        
        if (fs.existsSync(schemaPath)) {
            const schema = fs.readFileSync(schemaPath, 'utf8');
            
            // Split by semicolon but ignore those in procedures
            const queries = schema.split(';').filter(q => q.trim());
            
            for (let query of queries) {
                if (query.trim()) {
                    try {
                        await connection.query(query);
                        console.log(`✅ Executed query: ${query.substring(0, 50)}...`);
                    } catch (err) {
                        // Ignore "table already exists" errors
                        if (!err.message.includes('already exists')) {
                            console.log(`⚠️ Query error: ${err.message}`);
                        }
                    }
                }
            }
            
            console.log('✅ Schema loaded successfully');
        } else {
            console.log('⚠️ Schema file not found, creating tables manually...');
            
            // Create tables manually
            await connection.query(`
                CREATE TABLE IF NOT EXISTS voters (
                    id INT PRIMARY KEY AUTO_INCREMENT,
                    fayda_id VARCHAR(50) UNIQUE NOT NULL,
                    full_name VARCHAR(100) NOT NULL,
                    date_of_birth DATE NOT NULL,
                    has_voted BOOLEAN DEFAULT FALSE,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `);
            
            await connection.query(`
                CREATE TABLE IF NOT EXISTS parties (
                    id INT PRIMARY KEY AUTO_INCREMENT,
                    name VARCHAR(100) UNIQUE NOT NULL,
                    symbol VARCHAR(50) NOT NULL,
                    leader VARCHAR(100) NOT NULL,
                    founded_year INT,
                    description TEXT,
                    color_code VARCHAR(7) DEFAULT '#000000',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                )
            `);
            
            // Insert sample parties
            await connection.query(`
                INSERT IGNORE INTO parties (name, symbol, leader, founded_year, description, color_code) VALUES
                ('Democratic Party', 'dem-logo.png', 'John Smith', 1990, 'For the people, by the people', '#1E88E5'),
                ('Progressive Alliance', 'prog-logo.png', 'Sarah Johnson', 1995, 'Progress through unity', '#43A047'),
                ('People''s Choice', 'people-logo.png', 'Michael Brown', 2000, 'Your voice matters', '#FB8C00'),
                ('Reform Party', 'reform-logo.png', 'Emily Davis', 2005, 'Reform for better future', '#E53935')
            `);
            
            console.log('✅ Tables created successfully');
        }

        // Insert sample voters (if not exists)
        await connection.query(`
            INSERT IGNORE INTO voters (fayda_id, full_name, date_of_birth, has_voted) VALUES
            ('FAYDA001', 'Test Voter 1', '1990-01-01', FALSE),
            ('FAYDA002', 'Test Voter 2', '1995-05-15', FALSE),
            ('FAYDA003', 'Test Voter 3', '1988-12-20', FALSE)
        `);

        // Initialize election status
        await connection.query(`
            INSERT IGNORE INTO election_status (id, status) VALUES (1, 'CLOSED')
        `);

        console.log('\n📊 Database Setup Complete!');
        console.log('========================');
        console.log('✅ Voters table ready');
        console.log('✅ Parties table ready with sample data');
        console.log('✅ Election status initialized');
        
        // Show tables
        const [tables] = await connection.query('SHOW TABLES');
        console.log('\n📋 Tables in database:');
        tables.forEach(table => {
            console.log(`   - ${Object.values(table)[0]}`);
        });

    } catch (error) {
        console.error('❌ Setup failed:', error.message);
        console.log('\n🔧 XAMPP Troubleshooting:');
        console.log('1. Open XAMPP Control Panel as Administrator');
        console.log('2. Click "Start" next to MySQL');
        console.log('3. Check if port 3306 is shown in the logs');
        console.log('4. Try stopping and starting MySQL again');
        console.log('5. Make sure no other MySQL service is running');
    } finally {
        if (connection) {
            await connection.end();
            console.log('\n👋 Database connection closed');
        }
    }
}

setupXAMPPDatabase();