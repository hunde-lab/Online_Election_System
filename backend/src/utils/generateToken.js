const jwt = require('jsonwebtoken');

const generateToken = (id, role = 'voter') => {
    return jwt.sign(
        { id, role },
        process.env.JWT_SECRET,
        { expiresIn: role === 'admin' ? process.env.ADMIN_JWT_EXPIRE : process.env.JWT_EXPIRE }
    );
};

module.exports = generateToken;