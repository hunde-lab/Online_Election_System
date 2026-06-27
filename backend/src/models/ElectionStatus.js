const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ElectionStatus = sequelize.define('ElectionStatus', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    status: {
        type: DataTypes.ENUM('OPEN', 'CLOSED'),
        defaultValue: 'CLOSED'
    },
    updated_by: {
        type: DataTypes.INTEGER,
        references: {
            model: 'admins',
            key: 'id'
        }
    }
}, {
    tableName: 'election_status',
    timestamps: true,
    createdAt: false,
    updatedAt: 'updated_at'
});

module.exports = ElectionStatus;