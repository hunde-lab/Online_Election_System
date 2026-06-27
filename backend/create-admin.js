const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

async function createAdmin() {
    let connection;
    
    try {
        // Connect to MySQL (XAMPP default - no password)
        connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',  // No password for XAMPP
            database: 'election_system'
        });

        console.log('✅ Connected to database');

        // Check if admin already exists
        const [existing] = await connection.query(
            'SELECT * FROM admins WHERE email = ? OR username = ?',
            ['admin@election.com', 'admin']
        );

        if (existing.length > 0) {
            console.log('⚠️ Admin already exists:');
            console.log(existing[0]);
            
            // Update existing admin's password
            const hashedPassword = await bcrypt.hash('Admin@123', 10);
            await connection.query(
                'UPDATE admins SET password_hash = ? WHERE id = ?',
                [hashedPassword, existing[0].id]
            );
            console.log('✅ Admin password updated');
        } else {
            // Create new admin with hashed password
            const hashedPassword = await bcrypt.hash('Admin@123', 10);
            
            await connection.query(
                'INSERT INTO admins (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
                ['admin', 'admin@election.com', hashedPassword, 'super_admin']
            );
            
            console.log('✅ Admin created successfully');
        }

        // Verify the admin
        const [admins] = await connection.query('SELECT id, username, email, role FROM admins');
        console.log('\n📋 Current admins in database:');
        console.table(admins);

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        if (connection) {
            await connection.end();
            console.log('👋 Database connection closed');
        }
    }
}

createAdmin();