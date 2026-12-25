const jwt = require('jsonwebtoken');

const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 16) {
        throw new Error('JWT_SECRET must be set in environment variables (at least 16 characters).');
    }
    return secret;
};

const generateToken = (id, role = 'voter') => {
    const expiresMap = {
        admin: process.env.ADMIN_JWT_EXPIRE || '1d',
        super_admin: process.env.ADMIN_JWT_EXPIRE || '1d',
        voter_otp: '10m',
        voter: process.env.JWT_EXPIRE || '2h',
    };

    return jwt.sign(
        { id, role },
        getJwtSecret(),
        { expiresIn: expiresMap[role] || '2h' }
    );
};

module.exports = generateToken;
module.exports.getJwtSecret = getJwtSecret;
