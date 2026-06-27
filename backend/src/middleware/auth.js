const jwt = require('jsonwebtoken');
const { Admin, Voter } = require('../models');

// Protect routes - verify JWT token
const protect = async (req, res, next) => {
    let token;

    // Check for token in headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({
            success: false,
            error: 'Not authorized to access this route'
        });
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Attach user to request object
        if (decoded.role === 'admin') {
            req.user = await Admin.findByPk(decoded.id, {
                attributes: { exclude: ['password_hash'] }
            });
        } else {
            req.user = await Voter.findByPk(decoded.id);
        }

        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: 'User not found'
            });
        }

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            error: 'Not authorized to access this route'
        });
    }
};

// Admin only middleware
const adminOnly = (req, res, next) => {
    if (req.user && req.user.role) {
        // User is from Admin model (has role property)
        next();
    } else {
        return res.status(403).json({
            success: false,
            error: 'Admin access only'
        });
    }
};

// Check if election is open
const electionOpen = async (req, res, next) => {
    try {
        const { ElectionStatus } = require('../models');
        const status = await ElectionStatus.findOne({
            order: [['updated_at', 'DESC']]
        });

        if (!status || status.status !== 'OPEN') {
            return res.status(403).json({
                success: false,
                error: 'Election is currently closed'
            });
        }
        next();
    } catch (error) {
        next(error);
    }
};

module.exports = { protect, adminOnly, electionOpen };