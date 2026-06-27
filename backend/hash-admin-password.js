const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function updateAdminPassword() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'election_system'
    });

    try {
        console.log('🔐 Updating admin password...');
        
        // Hash the password
        const password = 'Admin@123';
        const hashedPassword = await bcrypt.hash(password, 10);
        
        console.log('Generated hash:', hashedPassword);
        
        // Update admin password
        const [result] = await connection.query(
            'UPDATE admins SET password_hash = ? WHERE email = ?',
            [hashedPassword, 'admin@election.com']
        );
        
        if (result.affectedRows > 0) {
            console.log('✅ Admin password updated successfully!');
        } else {
            console.log('⚠️ Admin not found. Creating new admin...');
            
            // If no admin exists, create one
            await connection.query(
                'INSERT INTO admins (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
                ['admin', 'admin@election.com', hashedPassword, 'super_admin']
            );
            console.log('✅ Admin created with hashed password!');
        }
        
        // Verify the update
        const [admins] = await connection.query(
            'SELECT id, username, email, role FROM admins WHERE email = ?',
            ['admin@election.com']
        );
        
        console.log('\n📋 Admin in database:');
        console.table(admins);
        
        // Test the password
        const [admin] = await connection.query(
            'SELECT password_hash FROM admins WHERE email = ?',
            ['admin@election.com']
        );
        
        if (admin.length > 0) {
            const isValid = await bcrypt.compare(password, admin[0].password_hash);
            console.log('\n🔐 Password test:', isValid ? '✅ Valid' : '❌ Invalid');
        }
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

updateAdminPassword();