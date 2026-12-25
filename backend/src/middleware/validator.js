const { body, validationResult } = require('express-validator');

const validate = (validations) => {
    return async (req, res, next) => {
        await Promise.all(validations.map((validation) => validation.run(req)));

        const errors = validationResult(req);
        if (errors.isEmpty()) {
            return next();
        }

        const formatted = errors.array().map((err) => ({
            field: err.path,
            message: err.msg
        }));

        return res.status(400).json({
            success: false,
            error: formatted[0].message,
            errors: formatted
        });
    };
};

// Strict YYYY-MM-DD validator without timezone shifting (.toDate() avoided)
const isValidDateOnly = (value) => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }
    const [y, m, d] = value.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
        dt.getUTCFullYear() === y &&
        dt.getUTCMonth() === m - 1 &&
        dt.getUTCDate() === d
    );
};

// Voter login validation
const voterLoginValidation = [
    body('fayda_id')
        .trim()
        .notEmpty().withMessage('Fayda ID is required')
        .isString().withMessage('Fayda ID must be a string')
        .isLength({ min: 5, max: 50 }).withMessage('Fayda ID must be between 5 and 50 characters'),
    body('date_of_birth')
        .trim()
        .notEmpty().withMessage('Date of birth is required')
        .custom(isValidDateOnly).withMessage('Date of birth must be in YYYY-MM-DD format')
];

// OTP verification validation
const otpValidation = [
    body('otp')
        .trim()
        .notEmpty().withMessage('Verification code is required')
        .isString().withMessage('Verification code must be a string')
        .matches(/^\d{6}$/).withMessage('Verification code must be exactly 6 digits')
];

// Admin login validation
const adminLoginValidation = [
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please provide a valid email'),
    body('password')
        .notEmpty().withMessage('Password is required')
        .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

// Party validation (handles empty string for optional founded_year)
const partyValidation = [
    body('name')
        .trim()
        .notEmpty().withMessage('Party name is required')
        .isLength({ min: 2, max: 100 }).withMessage('Party name must be between 2 and 100 characters'),
    body('symbol')
        .trim()
        .notEmpty().withMessage('Party symbol is required')
        .isLength({ max: 50 }).withMessage('Party symbol must be 50 characters or fewer'),
    body('leader')
        .trim()
        .notEmpty().withMessage('Party leader is required')
        .isLength({ min: 2, max: 100 }).withMessage('Party leader must be between 2 and 100 characters'),
    body('founded_year')
        .optional({ values: 'falsy' })
        .isInt({ min: 1800, max: new Date().getFullYear() })
        .withMessage(`Founded year must be between 1800 and ${new Date().getFullYear()}`)
        .toInt(),
    body('description')
        .optional({ values: 'null' })
        .isString().withMessage('Description must be text')
        .isLength({ max: 2000 }).withMessage('Description must be 2000 characters or fewer'),
    body('color_code')
        .optional({ values: 'falsy' })
        .matches(/^#[0-9A-F]{6}$/i)
        .withMessage('Color code must be a valid hex color (e.g., #2563EB)')
];

// Vote validation
const voteValidation = [
    body('party_id')
        .notEmpty().withMessage('Party selection is required')
        .isInt({ min: 1 }).withMessage('Invalid party ID')
        .toInt()
];

// Voter creation validation (Admin)
const voterCreateValidation = [
    body('fayda_id')
        .trim()
        .notEmpty().withMessage('Fayda ID is required')
        .isLength({ min: 5, max: 50 }).withMessage('Fayda ID must be between 5 and 50 characters'),
    body('full_name')
        .trim()
        .notEmpty().withMessage('Full name is required')
        .isLength({ min: 2, max: 100 }).withMessage('Full name must be between 2 and 100 characters'),
    body('date_of_birth')
        .trim()
        .notEmpty().withMessage('Date of birth is required')
        .custom(isValidDateOnly).withMessage('Date of birth must be in YYYY-MM-DD format')
];

// Voter update validation (Admin)
const voterUpdateValidation = [
    body('full_name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 100 }).withMessage('Full name must be between 2 and 100 characters'),
    body('date_of_birth')
        .optional()
        .trim()
        .custom(isValidDateOnly).withMessage('Date of birth must be in YYYY-MM-DD format')
];

// Election status & settings validation (Admin)
const electionStatusValidation = [
    body('status')
        .optional()
        .isIn(['OPEN', 'CLOSED']).withMessage('Status must be either OPEN or CLOSED'),
    body('title')
        .optional()
        .trim()
        .isLength({ min: 3, max: 150 }).withMessage('Election title must be between 3 and 150 characters'),
    body('description')
        .optional({ values: 'null' })
        .isString()
        .isLength({ max: 1000 }).withMessage('Description must be 1000 characters or fewer'),
    body('start_at')
        .optional({ values: 'falsy' })
        .isISO8601().withMessage('Start time must be a valid date/time'),
    body('end_at')
        .optional({ values: 'falsy' })
        .isISO8601().withMessage('End time must be a valid date/time'),
    body('results_published')
        .optional()
        .isBoolean().withMessage('results_published must be true or false')
];

module.exports = {
    validate,
    voterLoginValidation,
    otpValidation,
    adminLoginValidation,
    partyValidation,
    voteValidation,
    voterCreateValidation,
    voterUpdateValidation,
    electionStatusValidation
};
