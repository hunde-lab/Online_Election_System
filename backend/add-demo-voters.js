const mysql = require('mysql2/promise');

async function addDemoVoters() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'election_system'
    });

    try {
        console.log('👥 Adding demo voters...');
        
        const demoVoters = [
            ['FAYDA004', 'Alice Johnson', '1992-03-10'],
            ['FAYDA005', 'Bob Williams', '1985-07-22'],
            ['FAYDA006', 'Carol Davis', '1998-11-30'],
            ['FAYDA007', 'David Brown', '1991-09-15'],
            ['FAYDA008', 'Eva Garcia', '1993-12-05'],
            ['FAYDA009', 'Frank Miller', '1987-04-18'],
            ['FAYDA010', 'Grace Lee', '1996-08-25'],
            ['FAYDA011', 'Henry Wilson', '1989-02-14'],
            ['FAYDA012', 'Ivy Chen', '1994-06-20'],
            ['FAYDA013', 'Jack Taylor', '1990-10-08'],
            ['FAYDA014', 'Kelly Martin', '1997-01-12'],
            ['FAYDA015', 'Liam Anderson', '1988-05-03']
        ];

        for (const voter of demoVoters) {
            try {
                await connection.query(
                    'INSERT INTO voters (fayda_id, full_name, date_of_birth) VALUES (?, ?, ?)',
                    voter
                );
                console.log(`✅ Added: ${voter[1]} (${voter[0]})`);
            } catch (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    console.log(`⚠️ ${voter[0]} already exists`);
                } else {
                    console.error(`❌ Error adding ${voter[0]}:`, err.message);
                }
            }
        }

        // Show all voters
        const [voters] = await connection.query(
            'SELECT id, fayda_id, full_name, date_of_birth, has_voted FROM voters ORDER BY id'
        );
        
        console.log('\n📋 All Demo Voters:');
        console.log('=' . repeat(80));
        voters.forEach(v => {
            console.log(`${v.id}. ${v.fayda_id} | ${v.full_name} | ${v.date_of_birth} | Voted: ${v.has_voted ? '✅' : '❌'}`);
        });
        
        console.log(`\n✅ Total voters: ${voters.length}`);
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

addDemoVoters();