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
    getAllVoters
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');
const { validate, adminLoginValidation, partyValidation } = require('../middleware/validator');

// Public route
router.post('/login', validate(adminLoginValidation), adminLogin);

// All routes below require authentication and admin privileges
router.use(protect, adminOnly);

router.get('/profile', getAdminProfile);
router.get('/parties', getAllParties);
router.post('/parties', validate(partyValidation), createParty);
router.put('/parties/:id', validate(partyValidation), updateParty);
router.delete('/parties/:id', deleteParty);
router.get('/election-status', getElectionStatus);
router.put('/election-status', updateElectionStatus);
router.get('/stats', getElectionStats);
router.get('/voters', getAllVoters);

module.exports = router;