const mysql = require('mysql2');
require('dotenv').config();

// Test with mysql2 directly
const connection = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to database:');
        console.error('Message:', err.message);
        console.error('Code:', err.code);
        console.error('SQL State:', err.sqlState);
        
        // Try connecting without database first
        console.log('\nTrying to connect without database...');
        const testConnection = mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD
        });
        
        testConnection.connect((err2) => {
            if (err2) {
                console.error('Still cannot connect. Check your MySQL credentials.');
                console.error('Error:', err2.message);
            } else {
                console.log('✅ Connected to MySQL server but database does not exist');
                console.log('Creating database...');
                
                testConnection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`, (err3) => {
                    if (err3) {
                        console.error('Error creating database:', err3.message);
                    } else {
                        console.log(`✅ Database ${process.env.DB_NAME} created successfully`);
                    }
                    testConnection.end();
                });
            }
        });
    } else {
        console.log('✅ Connected to database successfully!');
        connection.end();
    }
});