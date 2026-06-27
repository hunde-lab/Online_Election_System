const { Voter, Vote, Party, ElectionStatus } = require('../models');
const { sequelize } = require('../config/database');
const { isEligibleVoter } = require('../utils/ageCalculator');
const { generateVoteHash } = require('../utils/voteHash');
const generateToken = require('../utils/generateToken');

// @desc    Voter login
// @route   POST /api/voters/login
// @access  Public
const voterLogin = async (req, res, next) => {
    try {
        const { fayda_id, date_of_birth } = req.body;

        // Find voter by Fayda ID
        const voter = await Voter.findOne({
            where: { fayda_id }
        });

        if (!voter) {
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials'
            });
        }

        // Check if date of birth matches
        const voterDOB = new Date(voter.date_of_birth).toISOString().split('T')[0];
        const inputDOB = new Date(date_of_birth).toISOString().split('T')[0];

        if (voterDOB !== inputDOB) {
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials'
            });
        }

        // Check age eligibility
        if (!isEligibleVoter(voter.date_of_birth)) {
            return res.status(403).json({
                success: false,
                error: 'You must be at least 18 years old to vote'
            });
        }

        // Check if already voted
        if (voter.has_voted) {
            return res.status(403).json({
                success: false,
                error: 'You have already cast your vote'
            });
        }

        // Check if election is open
        const electionStatus = await ElectionStatus.findOne({
            order: [['updated_at', 'DESC']]
        });

        if (!electionStatus || electionStatus.status !== 'OPEN') {
            return res.status(403).json({
                success: false,
                error: 'Election is currently closed'
            });
        }

        // Generate token
        const token = generateToken(voter.id, 'voter');

        // Simulate OTP (for demo purposes)
        const simulatedOTP = Math.floor(100000 + Math.random() * 900000).toString();

        // In a real app, you'd send this via SMS
        // For demo, we'll return it in response (don't do this in production!)
        if (process.env.NODE_ENV === 'development') {
            console.log(`OTP for ${voter.full_name}: ${simulatedOTP}`);
        }

        res.json({
            success: true,
            data: {
                id: voter.id,
                name: voter.full_name,
                fayda_id: voter.fayda_id,
                has_voted: voter.has_voted,
                token,
                // Only in development - remove in production!
                ...(process.env.NODE_ENV === 'development' && { simulated_otp: simulatedOTP })
            },
            message: 'Login successful. Please verify OTP.'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Verify OTP (simulated)
// @route   POST /api/voters/verify-otp
// @access  Private
const verifyOTP = async (req, res, next) => {
    try {
        const { otp } = req.body;
        const voterId = req.user.id;

        // In a real app, you'd verify the OTP from your SMS service
        // For demo, we'll accept any 6-digit code
        if (!otp || otp.length !== 6) {
            return res.status(400).json({
                success: false,
                error: 'Valid OTP is required'
            });
        }

        // For demo, we'll consider OTP verified
        res.json({
            success: true,
            message: 'OTP verified successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get voter profile
// @route   GET /api/voters/profile
// @access  Private
const getVoterProfile = async (req, res, next) => {
    try {
        const voter = await Voter.findByPk(req.user.id, {
            attributes: { exclude: ['created_at'] }
        });

        res.json({
            success: true,
            data: voter
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Check if voter has voted
// @route   GET /api/voters/has-voted
// @access  Private
const checkVoted = async (req, res, next) => {
    try {
        const voter = await Voter.findByPk(req.user.id);

        res.json({
            success: true,
            data: {
                has_voted: voter.has_voted
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get eligible parties for voting
// @route   GET /api/voters/parties
// @access  Private
const getEligibleParties = async (req, res, next) => {
    try {
        // Check if voter has already voted
        const voter = await Voter.findByPk(req.user.id);
        
        if (voter.has_voted) {
            return res.status(403).json({
                success: false,
                error: 'You have already cast your vote'
            });
        }

        // Get all parties
        const parties = await Party.findAll({
            attributes: ['id', 'name', 'symbol', 'leader', 'color_code'],
            order: [['name', 'ASC']]
        });

        res.json({
            success: true,
            data: parties
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Cast vote
// @route   POST /api/voters/vote
// @access  Private
const castVote = async (req, res, next) => {
    const transaction = await sequelize.transaction();

    try {
        const { party_id } = req.body;
        const voterId = req.user.id;

        // Check if voter exists and hasn't voted
        const voter = await Voter.findByPk(voterId, { transaction });
        
        if (!voter) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                error: 'Voter not found'
            });
        }

        if (voter.has_voted) {
            await transaction.rollback();
            return res.status(403).json({
                success: false,
                error: 'You have already cast your vote'
            });
        }

        // Check if party exists
        const party = await Party.findByPk(party_id, { transaction });
        
        if (!party) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                error: 'Party not found'
            });
        }

        // Check if election is still open
        const electionStatus = await ElectionStatus.findOne({
            order: [['updated_at', 'DESC']],
            transaction
        });

        if (!electionStatus || electionStatus.status !== 'OPEN') {
            await transaction.rollback();
            return res.status(403).json({
                success: false,
                error: 'Election is currently closed'
            });
        }

        // Generate unique vote hash
        const voteHash = generateVoteHash(voterId, party_id, Date.now());

        // Create vote record
        await Vote.create({
            voter_id: voterId,
            party_id,
            vote_hash: voteHash
        }, { transaction });

        // Mark voter as having voted
        await voter.update({ has_voted: true }, { transaction });

        await transaction.commit();

        res.json({
            success: true,
            message: 'Vote cast successfully',
            data: {
                vote_hash: voteHash,
                voted_at: new Date().toISOString()
            }
        });
    } catch (error) {
        await transaction.rollback();
        next(error);
    }
};

module.exports = {
    voterLogin,
    verifyOTP,
    getVoterProfile,
    checkVoted,
    getEligibleParties,
    castVote
};