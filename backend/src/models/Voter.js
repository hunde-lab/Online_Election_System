const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Voter = sequelize.define('Voter', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    fayda_id: {
        type: DataTypes.STRING(50),
        unique: true,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    full_name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    date_of_birth: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    has_voted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    tableName: 'voters',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
});

module.exports = Voter;