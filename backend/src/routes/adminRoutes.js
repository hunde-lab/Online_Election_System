const express = require('express');
const router = express.Router();
const {
    adminLogin,
    getAdminProfile,
    getAllParties,
    createParty,
    updateParty,
    deleteParty,
    getElectionStatus,
    updateElectionStatus,
    getElectionStats,
    getAllVoters,
    createVoter,
    updateVoter,
    getActivityLogs
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');
const {
    validate,
    adminLoginValidation,
    partyValidation,
    voterCreateValidation,
    voterUpdateValidation,
    electionStatusValidation
} = require('../middleware/validator');
const { createRateLimiter } = require('../middleware/rateLimiter');

const adminLoginLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 15,
    message: 'Too many admin login attempts. Please try again later.'
});

// Public route
router.post('/login', adminLoginLimiter, validate(adminLoginValidation), adminLogin);

// All routes below require authenticated admin/super_admin
router.use(protect, adminOnly);

router.get('/profile', getAdminProfile);

// Parties
router.get('/parties', getAllParties);
router.post('/parties', validate(partyValidation), createParty);
router.put('/parties/:id', validate(partyValidation), updateParty);
router.delete('/parties/:id', deleteParty);

// Election control & scheduling
router.get('/election-status', getElectionStatus);
router.put('/election-status', validate(electionStatusValidation), updateElectionStatus);

// Analytics & audit logs
router.get('/stats', getElectionStats);
router.get('/activity-logs', getActivityLogs);

// Voters management
router.get('/voters', getAllVoters);
router.post('/voters', validate(voterCreateValidation), createVoter);
router.put('/voters/:id', validate(voterUpdateValidation), updateVoter);

module.exports = router;
