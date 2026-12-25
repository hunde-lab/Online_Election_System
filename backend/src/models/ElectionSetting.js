const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ElectionSetting = sequelize.define('ElectionSetting', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING(150),
        allowNull: false,
        defaultValue: 'General Election'
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    start_at: {
        type: DataTypes.DATE,
        allowNull: true
    },
    end_at: {
        type: DataTypes.DATE,
        allowNull: true
    },
    results_published: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    },
    updated_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'admins',
            key: 'id'
        }
    }
}, {
    tableName: 'election_settings',
    timestamps: true,
    createdAt: false,
    updatedAt: 'updated_at'
});

module.exports = ElectionSetting;
