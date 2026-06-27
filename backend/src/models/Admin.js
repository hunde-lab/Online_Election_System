const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const bcrypt = require('bcryptjs');

const Admin = sequelize.define('Admin', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    username: {
        type: DataTypes.STRING(50),
        unique: true,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING(100),
        unique: true,
        allowNull: false,
        validate: {
            isEmail: true
        }
    },
    password_hash: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    role: {
        type: DataTypes.ENUM('super_admin', 'admin'),
        defaultValue: 'admin'
    },
    last_login: {
        type: DataTypes.DATE
    }
}, {
    tableName: 'admins',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    hooks: {
        beforeCreate: async (admin) => {
            if (admin.password_hash) {
                admin.password_hash = await bcrypt.hash(admin.password_hash, 10);
            }
        },
        beforeUpdate: async (admin) => {
            if (admin.changed('password_hash')) {
                admin.password_hash = await bcrypt.hash(admin.password_hash, 10);
            }
        }
    }
});

// Instance method to check password
Admin.prototype.validatePassword = async function(password) {
    return bcrypt.compare(password, this.password_hash);
};

module.exports = Admin;