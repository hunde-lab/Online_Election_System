const express = require('express');
const router = express.Router();
const {
    voterLogin,
    verifyOTP,
    resendOTP,
    getVoterProfile,
    checkVoted,
    getVoteReceipt,
    getEligibleParties,
    castVote
} = require('../controllers/voterController');
const { protect, otpSession, voterOnly, electionOpen } = require('../middleware/auth');
const { validate, voterLoginValidation, otpValidation, voteValidation } = require('../middleware/validator');
const { createRateLimiter } = require('../middleware/rateLimiter');

const loginLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: 'Too many login attempts. Please wait a few minutes before trying again.'
});

const otpLimiter = createRateLimiter({
    windowMs: 10 * 60 * 1000,
    max: 20,
    message: 'Too many verification attempts. Please wait before trying again.'
});

const voteLimiter = createRateLimiter({
    windowMs: 5 * 60 * 1000,
    max: 15,
    message: 'Too many vote submission requests. Please slow down.'
});

// Public step 1 login
router.post('/login', loginLimiter, validate(voterLoginValidation), voterLogin);

// Scoped OTP verification routes (step 2)
router.post('/verify-otp', otpLimiter, otpSession, validate(otpValidation), verifyOTP);
router.post('/resend-otp', otpLimiter, otpSession, resendOTP);

// Protected voter-only routes (rejects admin tokens & pre-OTP tokens)
router.use(protect, voterOnly);

router.get('/profile', getVoterProfile);
router.get('/has-voted', checkVoted);
router.get('/receipt', getVoteReceipt);
router.get('/parties', electionOpen, getEligibleParties);
router.post('/vote', voteLimiter, electionOpen, validate(voteValidation), castVote);

module.exports = router;
