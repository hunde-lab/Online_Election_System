const mysql = require('mysql2/promise');

async function resetVoters() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'election_system'
    });

    try {
        console.log('🔄 Resetting voters...');
        
        // Show before
        const [before] = await connection.query(
            'SELECT id, fayda_id, full_name, has_voted FROM voters'
        );
        console.log('\n📊 Before reset:');
        console.table(before);

        // Reset voters
        await connection.query('UPDATE voters SET has_voted = 0');
        
        // Optional: Clear all votes
        await connection.query('DELETE FROM votes');
        
        // Show after
        const [after] = await connection.query(
            'SELECT id, fayda_id, full_name, has_voted FROM voters'
        );
        console.log('\n📊 After reset:');
        console.table(after);
        
        console.log('\n✅ All voters reset! You can now test again.');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

resetVoters();