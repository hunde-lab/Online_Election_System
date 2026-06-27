const express = require('express');
const router = express.Router();
const {
    voterLogin,
    verifyOTP,
    getVoterProfile,
    checkVoted,
    getEligibleParties,
    castVote
} = require('../controllers/voterController');
const { protect, electionOpen } = require('../middleware/auth');
const { validate, voterLoginValidation } = require('../middleware/validator');

// Public routes
router.post('/login', validate(voterLoginValidation), voterLogin);

// Protected routes
router.use(protect); // All routes below this require authentication

router.post('/verify-otp', verifyOTP);
router.get('/profile', getVoterProfile);
router.get('/has-voted', checkVoted);
router.get('/parties', electionOpen, getEligibleParties);
router.post('/vote', electionOpen, castVote);

module.exports = router;