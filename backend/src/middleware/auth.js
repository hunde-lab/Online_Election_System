const jwt = require('jsonwebtoken');
const { Admin, Voter } = require('../models');
const { getJwtSecret } = require('../utils/generateToken');
const { getCurrentElectionState } = require('../utils/electionHelper');

const ADMIN_ROLES = new Set(['admin', 'super_admin']);

const extractBearerToken = (req) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        return authHeader.slice(7).trim();
    }
    return null;
};

// Verify JWT token for authenticated voter or admin sessions (rejects pre-OTP tokens)
const protect = async (req, res, next) => {
    const token = extractBearerToken(req);

    if (!token) {
        return res.status(401).json({
            success: false,
            error: 'Authentication required. Please log in.'
        });
    }

    try {
        const decoded = jwt.verify(token, getJwtSecret());

        if (decoded.role === 'voter_otp') {
            return res.status(401).json({
                success: false,
                error: 'Please complete OTP verification first.'
            });
        }

        if (ADMIN_ROLES.has(decoded.role)) {
            const admin = await Admin.findByPk(decoded.id, {
                attributes: { exclude: ['password_hash'] }
            });
            if (!admin) {
                return res.status(401).json({ success: false, error: 'Account not found.' });
            }
            req.user = admin;
            req.authRole = admin.role;
            req.userType = 'admin';
        } else if (decoded.role === 'voter') {
            const voter = await Voter.findByPk(decoded.id);
            if (!voter) {
                return res.status(401).json({ success: false, error: 'Voter account not found.' });
            }
            req.user = voter;
            req.authRole = 'voter';
            req.userType = 'voter';
        } else {
            return res.status(401).json({ success: false, error: 'Invalid session role.' });
        }

        next();
    } catch (error) {
        const message = error.name === 'TokenExpiredError'
            ? 'Session expired. Please log in again.'
            : 'Invalid authentication token.';
        return res.status(401).json({
            success: false,
            error: message
        });
    }
};

// Allow strictly scoped pre-OTP tokens (for /verify-otp and /resend-otp)
const otpSession = async (req, res, next) => {
    const token = extractBearerToken(req);
    if (!token) {
        return res.status(401).json({
            success: false,
            error: 'Verification session missing. Please log in again.'
        });
    }

    try {
        const decoded = jwt.verify(token, getJwtSecret());
        if (decoded.role !== 'voter_otp') {
            return res.status(401).json({
                success: false,
                error: 'Invalid verification session.'
            });
        }

        const voter = await Voter.findByPk(decoded.id);
        if (!voter) {
            return res.status(401).json({ success: false, error: 'Voter not found.' });
        }

        req.user = voter;
        req.authRole = 'voter_otp';
        req.userType = 'voter_otp';
        next();
    } catch {
        return res.status(401).json({
            success: false,
            error: 'Verification session expired. Please log in again.'
        });
    }
};

// Admin only middleware (strict role allowlist)
const adminOnly = (req, res, next) => {
    if (req.userType === 'admin' && ADMIN_ROLES.has(req.authRole)) {
        return next();
    }
    return res.status(403).json({
        success: false,
        error: 'Admin access required.'
    });
};

// Voter only middleware (prevents admin JWTs from accessing voter endpoints)
const voterOnly = (req, res, next) => {
    if (req.userType === 'voter' && req.authRole === 'voter') {
        return next();
    }
    return res.status(403).json({
        success: false,
        error: 'Voter access required.'
    });
};

// Verify election is open AND within schedule window (if configured)
const electionOpen = async (req, res, next) => {
    try {
        const election = await getCurrentElectionState();

        if (election.status !== 'OPEN') {
            return res.status(403).json({
                success: false,
                error: 'Election is currently closed.'
            });
        }

        if (election.schedule_state === 'upcoming') {
            return res.status(403).json({
                success: false,
                error: 'Voting has not started yet.'
            });
        }

        if (election.schedule_state === 'ended') {
            return res.status(403).json({
                success: false,
                error: 'The scheduled voting window has ended.'
            });
        }

        req.electionState = election;
        next();
    } catch (error) {
        next(error);
    }
};

module.exports = { protect, otpSession, adminOnly, voterOnly, electionOpen };
