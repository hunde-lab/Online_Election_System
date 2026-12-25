const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
    process.env.DB_NAME || 'election_system',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',
    {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '3306', 10),
        dialect: 'mysql',
        logging: process.env.DB_LOGGING === 'true' ? console.log : false,
        pool: {
            max: 10,
            min: 0,
            acquire: 30000,
            idle: 10000
        },
        dialectOptions: {
            connectTimeout: 20000
        },
        retry: {
            max: 3
        }
    }
);

const testConnection = async () => {
    try {
        await sequelize.authenticate();
        await sequelize.query('SELECT 1+1 AS result');
        console.log('Database connection established successfully.');
        return true;
    } catch (error) {
        console.error('Database connection failed:', error.message);
        if (error.original) {
            console.error('Error code:', error.original.code);
        }
        console.error(
            'Check that XAMPP MySQL is running, DB credentials in backend/.env are correct, and the database exists.'
        );
        return false;
    }
};

/**
 * Safely creates additive helper tables without modifying or dropping any existing tables/data.
 */
const ensureAuxiliaryTables = async () => {
    await sequelize.query(`
        CREATE TABLE IF NOT EXISTS election_settings (
            id INT PRIMARY KEY AUTO_INCREMENT,
            title VARCHAR(150) NOT NULL DEFAULT 'General Election',
            description TEXT NULL,
            start_at DATETIME NULL,
            end_at DATETIME NULL,
            results_published BOOLEAN NOT NULL DEFAULT TRUE,
            updated_by INT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (updated_by) REFERENCES admins(id) ON DELETE SET NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await sequelize.query(`
        CREATE TABLE IF NOT EXISTS activity_logs (
            id INT PRIMARY KEY AUTO_INCREMENT,
            actor_type ENUM('admin', 'voter', 'system') NOT NULL DEFAULT 'system',
            actor_id INT NULL,
            action VARCHAR(80) NOT NULL,
            entity_type VARCHAR(50) NULL,
            entity_id INT NULL,
            details VARCHAR(255) NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_activity_created_at (created_at),
            INDEX idx_activity_action (action)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
};

module.exports = { sequelize, testConnection, ensureAuxiliaryTables };
