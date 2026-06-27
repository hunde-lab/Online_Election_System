const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function openElection() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'election_system'
    });

    try {
        // Check if admin exists
        const [admins] = await connection.query('SELECT * FROM admins WHERE email = ?', ['admin@election.com']);
        
        if (admins.length === 0) {
            // Create admin if doesn't exist
            const hashedPassword = await bcrypt.hash('Admin@123', 10);
            await connection.query(
                'INSERT INTO admins (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
                ['admin', 'admin@election.com', hashedPassword, 'super_admin']
            );
            console.log('✅ Admin created');
        }

        // Open election
        await connection.query('INSERT INTO election_status (status, updated_by) VALUES (?, ?)', ['OPEN', 1]);
        console.log('✅ Election is now OPEN');

        // Show status
        const [status] = await connection.query('SELECT * FROM election_status ORDER BY id DESC LIMIT 1');
        console.log('Current status:', status[0]);

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await connection.end();
    }
}

openElection();