const express = require('express');
const router = express.Router();
const {
    getPublicStatus,
    getPublicResults,
    getLeadingParty
} = require('../controllers/resultsController');

// Public routes — no authentication required
router.get('/status', getPublicStatus);
router.get('/', getPublicResults);
router.get('/leading', getLeadingParty);

module.exports = router;
