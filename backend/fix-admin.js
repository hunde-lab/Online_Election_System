const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function fixAdmin() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'election_system'
    });

    try {
        console.log('🔧 Fixing admin credentials...');
        
        // Hash the password
        const password = 'Admin@123';
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log('Generated hash:', hashedPassword);
        
        // Delete existing admin
        await connection.query('DELETE FROM admins WHERE email = ?', ['admin@election.com']);
        console.log('✅ Old admin removed');
        
        // Insert new admin
        await connection.query(
            'INSERT INTO admins (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
            ['admin', 'admin@election.com', hashedPassword, 'super_admin']
        );
        console.log('✅ New admin created');
        
        // Verify
        const [admins] = await connection.query('SELECT id, username, email, role FROM admins');
        console.log('📋 Admins in database:');
        console.table(admins);
        
        // Test the password
        const [admin] = await connection.query('SELECT password_hash FROM admins WHERE email = ?', ['admin@election.com']);
        const isValid = await bcrypt.compare(password, admin[0].password_hash);
        console.log('🔐 Password test:', isValid ? '✅ Valid' : '❌ Invalid');
        
        if (isValid) {
            console.log('\n🎉 Admin credentials are now:');
            console.log('   Email: admin@election.com');
            console.log('   Password: Admin@123');
        }
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

fixAdmin();