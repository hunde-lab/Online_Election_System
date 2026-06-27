// const { Sequelize } = require('sequelize');
// require('dotenv').config();

// const sequelize = new Sequelize(
//     process.env.DB_NAME,
//     process.env.DB_USER,
//     process.env.DB_PASSWORD,
//     {
//         host: process.env.DB_HOST,
//         port: process.env.DB_PORT,
//         dialect: 'mysql',
//         logging: process.env.NODE_ENV === 'development' ? console.log : false,
//         pool: {
//             max: 10,
//             min: 0,
//             acquire: 30000,
//             idle: 10000
//         }
//     }
// );

// const testConnection = async () => {
//     try {
//         await sequelize.authenticate();
//         console.log('Database connection established successfully.');
//     } catch (error) {
//         console.error('Unable to connect to the database:', error);
//         process.exit(1);
//     }
// };

// module.exports = { sequelize, testConnection };


const { Sequelize } = require('sequelize');
require('dotenv').config();

// XAMPP MySQL default configuration
const sequelize = new Sequelize(
    process.env.DB_NAME || 'election_system',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',  // Empty string for no password
    {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        dialect: 'mysql',
        logging: process.env.NODE_ENV === 'development' ? console.log : false,
        pool: {
            max: 5,
            min: 0,
            acquire: 30000,
            idle: 10000
        },
        dialectOptions: {
            // This helps with XAMPP connections
            connectTimeout: 60000
        },
        retry: {
            max: 3
        }
    }
);

const testConnection = async () => {
    try {
        await sequelize.authenticate();
        console.log('✅ Database connection established successfully.');
        
        // Test query
        const [results] = await sequelize.query('SELECT 1+1 as result');
        console.log('✅ Database query test passed.');
        
        return true;
    } catch (error) {
        console.error('❌ Database connection failed:');
        console.error('Error:', error.message);
        
        if (error.original) {
            console.error('Original error:', error.original.code);
            console.error('SQL Message:', error.original.sqlMessage);
        }
        
        console.log('\n🔧 Troubleshooting for XAMPP:');
        console.log('1. Make sure XAMPP MySQL is running (green light)');
        console.log('2. Check if port 3306 is not blocked');
        console.log('3. Try connecting manually: mysql -u root');
        console.log('4. Create database: CREATE DATABASE election_system;');
        
        return false;
    }
};

module.exports = { sequelize, testConnection };