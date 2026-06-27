const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Vote = sequelize.define('Vote', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    party_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'parties',
            key: 'id'
        }
    },
    voter_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true, // Ensures one person one vote
        references: {
            model: 'voters',
            key: 'id'
        }
    },
    vote_hash: {
        type: DataTypes.STRING(255),
        unique: true,
        allowNull: false
    }
}, {
    tableName: 'votes',
    timestamps: true,
    createdAt: 'voted_at',
    updatedAt: false
});

module.exports = Vote;