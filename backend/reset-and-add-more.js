const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function resetAndAddMore() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        multipleStatements: true
    });

    try {
        console.log('🔄 Performing complete reset...');
        
        // Drop and recreate database
        await connection.query('DROP DATABASE IF EXISTS election_system');
        await connection.query('CREATE DATABASE election_system');
        await connection.query('USE election_system');
        
        console.log('✅ Database recreated');

        // Create tables
        await connection.query(`
            CREATE TABLE voters (
                id INT PRIMARY KEY AUTO_INCREMENT,
                fayda_id VARCHAR(50) UNIQUE NOT NULL,
                full_name VARCHAR(100) NOT NULL,
                date_of_birth DATE NOT NULL,
                has_voted BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await connection.query(`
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
            )
        `);

        await connection.query(`
            CREATE TABLE votes (
                id INT PRIMARY KEY AUTO_INCREMENT,
                party_id INT NOT NULL,
                voter_id INT NOT NULL UNIQUE,
                vote_hash VARCHAR(255) UNIQUE NOT NULL,
                voted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (party_id) REFERENCES parties(id),
                FOREIGN KEY (voter_id) REFERENCES voters(id)
            )
        `);

        await connection.query(`
            CREATE TABLE admins (
                id INT PRIMARY KEY AUTO_INCREMENT,
                username VARCHAR(50) UNIQUE NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                role ENUM('super_admin', 'admin') DEFAULT 'admin',
                last_login TIMESTAMP NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await connection.query(`
            CREATE TABLE election_status (
                id INT PRIMARY KEY AUTO_INCREMENT,
                status ENUM('OPEN', 'CLOSED') DEFAULT 'CLOSED',
                updated_by INT,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (updated_by) REFERENCES admins(id)
            )
        `);

        console.log('✅ Tables created');

        // Insert parties
        await connection.query(`
            INSERT INTO parties (name, symbol, leader, founded_year, color_code) VALUES
            ('Democratic Party', '🐘', 'John Smith', 1990, '#1E88E5'),
            ('Progressive Alliance', '🦅', 'Sarah Johnson', 1995, '#43A047'),
            ('People\'s Choice', '⭐', 'Michael Brown', 2000, '#FB8C00'),
            ('Reform Party', '🔨', 'Emily Davis', 2005, '#E53935')
        `);

        console.log('✅ Parties created');

        // Insert MANY demo voters (15 voters)
        const voters = [
            ['FAYDA001', 'John Voter', '1990-01-01'],
            ['FAYDA002', 'Jane Voter', '1995-05-15'],
            ['FAYDA003', 'Bob Voter', '1988-12-20'],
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

        for (const voter of voters) {
            await connection.query(
                'INSERT INTO voters (fayda_id, full_name, date_of_birth) VALUES (?, ?, ?)',
                voter
            );
        }
        console.log(`✅ ${voters.length} voters created`);

        // Create admin
        const hashedPassword = await bcrypt.hash('Admin@123', 10);
        await connection.query(
            'INSERT INTO admins (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
            ['admin', 'admin@election.com', hashedPassword, 'super_admin']
        );
        console.log('✅ Admin created');

        // Open election
        await connection.query(
            'INSERT INTO election_status (status, updated_by) VALUES (?, ?)',
            ['OPEN', 1]
        );
        console.log('✅ Election opened');

        // Show summary
        console.log('\n📊 Database Summary:');
        console.log('=' . repeat(50));
        
        const [voterCount] = await connection.query('SELECT COUNT(*) as count FROM voters');
        const [partyCount] = await connection.query('SELECT COUNT(*) as count FROM parties');
        const [adminCount] = await connection.query('SELECT COUNT(*) as count FROM admins');
        
        console.log(`Voters: ${voterCount[0].count}`);
        console.log(`Parties: ${partyCount[0].count}`);
        console.log(`Admins: ${adminCount[0].count}`);
        
        console.log('\n👥 Demo Voters:');
        console.log('-'.repeat(50));
        
        const [allVoters] = await connection.query(
            'SELECT id, fayda_id, full_name, date_of_birth FROM voters ORDER BY id'
        );
        
        allVoters.forEach(v => {
            console.log(`${v.id}. ${v.fayda_id} | ${v.full_name} | DOB: ${v.date_of_birth}`);
        });

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

resetAndAddMore();