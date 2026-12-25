const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Party = sequelize.define('Party', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(100),
        unique: true,
        allowNull: false
    },
    symbol: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    leader: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    founded_year: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: {
            min: 1800,
            max: new Date().getFullYear()
        }
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    color_code: {
        type: DataTypes.STRING(7),
        defaultValue: '#2563EB',
        validate: {
            is: /^#[0-9A-F]{6}$/i
        }
    }
}, {
    tableName: 'parties',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Party;
