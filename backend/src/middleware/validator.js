const { body, validationResult } = require('express-validator');

// Validation rules
const validate = (validations) => {
    return async (req, res, next) => {
        await Promise.all(validations.map(validation => validation.run(req)));

        const errors = validationResult(req);
        if (errors.isEmpty()) {
            return next();
        }

        return res.status(400).json({
            success: false,
            errors: errors.array().map(err => ({
                field: err.path,
                message: err.msg
            }))
        });
    };
};

// Voter login validation
const voterLoginValidation = [
    body('fayda_id')
        .notEmpty().withMessage('Fayda ID is required')
        .isString().withMessage('Fayda ID must be a string')
        .isLength({ min: 5, max: 50 }).withMessage('Fayda ID must be between 5 and 50 characters'),
    body('date_of_birth')
        .notEmpty().withMessage('Date of birth is required')
        .isISO8601().withMessage('Valid date of birth is required')
        .toDate()
];

// Admin login validation
const adminLoginValidation = [
    body('email')
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please provide a valid email'),
    body('password')
        .notEmpty().withMessage('Password is required')
        .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

// Party validation
const partyValidation = [
    body('name')
        .notEmpty().withMessage('Party name is required')
        .isString().withMessage('Party name must be a string')
        .isLength({ min: 2, max: 100 }).withMessage('Party name must be between 2 and 100 characters'),
    body('symbol')
        .notEmpty().withMessage('Party symbol is required')
        .isString().withMessage('Party symbol must be a string'),
    body('leader')
        .notEmpty().withMessage('Party leader is required')
        .isString().withMessage('Party leader must be a string'),
    body('founded_year')
        .optional()
        .isInt({ min: 1800, max: new Date().getFullYear() })
        .withMessage(`Founded year must be between 1800 and ${new Date().getFullYear()}`),
    body('color_code')
        .optional()
        .matches(/^#[0-9A-F]{6}$/i)
        .withMessage('Color code must be a valid hex color (e.g., #FF0000)')
];

// Vote validation
const voteValidation = [
    body('party_id')
        .notEmpty().withMessage('Party ID is required')
        .isInt().withMessage('Party ID must be an integer')
];

module.exports = {
    validate,
    voterLoginValidation,
    adminLoginValidation,
    partyValidation,
    voteValidation
};