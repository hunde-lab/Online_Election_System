const express = require('express');
const router = express.Router();
const {
    getPublicResults,
    getLeadingParty
} = require('../controllers/resultsController');

// Public routes - no authentication required
router.get('/', getPublicResults);
router.get('/leading', getLeadingParty);

module.exports = router;