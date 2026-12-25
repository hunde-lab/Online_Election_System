const { Voter, Vote, Party } = require('../models');
const { sequelize } = require('../config/database');
const { isEligibleVoter } = require('../utils/ageCalculator');
const { generateVoteHash } = require('../utils/voteHash');
const generateToken = require('../utils/generateToken');
const { issueOtp, verifyStoredOtp } = require('../utils/otpStore');
const { getCurrentElectionState } = require('../utils/electionHelper');
const { logActivity } = require('../utils/activityLogger');

const formatDateOnly = (value) => {
    if (typeof value === 'string') return value.slice(0, 10);
    if (value instanceof Date) {
        const y = value.getFullYear();
        const m = String(value.getMonth() + 1).padStart(2, '0');
        const d = String(value.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }
    return '';
};

const formatVoterResponse = (voter) => ({
    id: voter.id,
    fayda_id: voter.fayda_id,
    full_name: voter.full_name,
    name: voter.full_name,
    date_of_birth: formatDateOnly(voter.date_of_birth),
    has_voted: Boolean(voter.has_voted),
    eligible: isEligibleVoter(voter.date_of_birth),
    created_at: voter.created_at
});

// @desc    Voter login step 1 (credentials check + scoped OTP session)
// @route   POST /api/voters/login
// @access  Public
const voterLogin = async (req, res, next) => {
    try {
        const { fayda_id, date_of_birth } = req.body;

        const voter = await Voter.findOne({ where: { fayda_id } });
        if (!voter) {
            return res.status(401).json({
                success: false,
                error: 'Invalid Fayda ID or date of birth.'
            });
        }

        const voterDOB = formatDateOnly(voter.date_of_birth);
        const inputDOB = formatDateOnly(date_of_birth);

        if (voterDOB !== inputDOB) {
            return res.status(401).json({
                success: false,
                error: 'Invalid Fayda ID or date of birth.'
            });
        }

        if (!isEligibleVoter(voter.date_of_birth)) {
            return res.status(403).json({
                success: false,
                error: 'You must be at least 18 years old to participate.'
            });
        }

        // Issue a short-lived OTP verification session token (cannot be used to vote)
        const otpToken = generateToken(voter.id, 'voter_otp');
        const otpResult = issueOtp(voter.id);

        if (otpResult.error) {
            return res.status(429).json({
                success: false,
                error: otpResult.error
            });
        }

        const isDev = process.env.NODE_ENV !== 'production';
        if (isDev) {
            console.log(`[DEMO OTP] Voter ${voter.fayda_id}: ${otpResult.otp}`);
        }

        res.json({
            success: true,
            data: {
                otp_required: true,
                otp_token: otpToken,
                expires_in_seconds: otpResult.expiresInSeconds,
                voter_preview: {
                    fayda_id: voter.fayda_id,
                    name: voter.full_name,
                    has_voted: Boolean(voter.has_voted)
                },
                ...(isDev && { simulated_otp: otpResult.otp })
            },
            message: 'Identity matched. Please enter the 6-digit verification code.'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Voter login step 2 (verify real hashed OTP & issue voting JWT)
// @route   POST /api/voters/verify-otp
// @access  Private (OTP Session)
const verifyOTP = async (req, res, next) => {
    try {
        const { otp } = req.body;
        const voter = req.user;

        const verification = verifyStoredOtp(voter.id, otp);
        if (!verification.valid) {
            return res.status(400).json({
                success: false,
                error: verification.reason
            });
        }

        const token = generateToken(voter.id, 'voter');
        const election = await getCurrentElectionState();

        await logActivity({
            actor_type: 'voter',
            actor_id: voter.id,
            action: 'VOTER_LOGIN',
            entity_type: 'voter',
            entity_id: voter.id,
            details: 'Voter verified identity via OTP'
        });

        res.json({
            success: true,
            data: {
                ...formatVoterResponse(voter),
                token,
                election_status: election.status
            },
            message: 'Verification successful. Welcome back.'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Resend OTP code
// @route   POST /api/voters/resend-otp
// @access  Private (OTP Session)
const resendOTP = async (req, res, next) => {
    try {
        const voter = req.user;
        const otpResult = issueOtp(voter.id);

        if (otpResult.error) {
            return res.status(429).json({
                success: false,
                error: otpResult.error
            });
        }

        const isDev = process.env.NODE_ENV !== 'production';
        if (isDev) {
            console.log(`[DEMO OTP RESEND] Voter ${voter.fayda_id}: ${otpResult.otp}`);
        }

        res.json({
            success: true,
            data: {
                expires_in_seconds: otpResult.expiresInSeconds,
                ...(isDev && { simulated_otp: otpResult.otp })
            },
            message: 'A new 6-digit verification code has been issued.'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get voter profile
// @route   GET /api/voters/profile
// @access  Private (Voter)
const getVoterProfile = async (req, res, next) => {
    try {
        const voter = await Voter.findByPk(req.user.id);
        if (!voter) {
            return res.status(404).json({ success: false, error: 'Voter not found.' });
        }

        res.json({
            success: true,
            data: formatVoterResponse(voter)
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Check if voter has voted (never exposes party choice)
// @route   GET /api/voters/has-voted
// @access  Private (Voter)
const checkVoted = async (req, res, next) => {
    try {
        const voter = await Voter.findByPk(req.user.id, {
            attributes: ['id', 'has_voted']
        });
        const voteRecord = voter.has_voted
            ? await Vote.findOne({
                where: { voter_id: voter.id },
                attributes: ['vote_hash', 'voted_at']
            })
            : null;

        res.json({
            success: true,
            data: {
                has_voted: Boolean(voter.has_voted),
                voted_at: voteRecord ? voteRecord.voted_at : null,
                vote_hash: voteRecord ? voteRecord.vote_hash : null
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get voter's own participation receipt (never exposes selected party)
// @route   GET /api/voters/receipt
// @access  Private (Voter)
const getVoteReceipt = async (req, res, next) => {
    try {
        const voteRecord = await Vote.findOne({
            where: { voter_id: req.user.id },
            attributes: ['vote_hash', 'voted_at']
        });

        if (!voteRecord) {
            return res.json({
                success: true,
                data: {
                    has_voted: false,
                    vote_hash: null,
                    voted_at: null
                }
            });
        }

        const election = await getCurrentElectionState();
        res.json({
            success: true,
            data: {
                has_voted: true,
                vote_hash: voteRecord.vote_hash,
                voted_at: voteRecord.voted_at,
                election_title: election.title
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get eligible parties for voting
// @route   GET /api/voters/parties
// @access  Private (Voter)
const getEligibleParties = async (req, res, next) => {
    try {
        const voter = await Voter.findByPk(req.user.id, {
            attributes: ['id', 'has_voted']
        });

        if (!voter) {
            return res.status(404).json({ success: false, error: 'Voter not found.' });
        }

        if (voter.has_voted) {
            return res.status(403).json({
                success: false,
                error: 'You have already cast your vote.'
            });
        }

        const parties = await Party.findAll({
            attributes: ['id', 'name', 'symbol', 'leader', 'founded_year', 'description', 'color_code'],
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

// @desc    Cast vote atomically with row-level lock
// @route   POST /api/voters/vote
// @access  Private (Voter)
const castVote = async (req, res, next) => {
    const transaction = await sequelize.transaction();

    try {
        const { party_id } = req.body;
        const voterId = req.user.id;

        // Lock voter row inside transaction to prevent concurrent double-voting
        const voter = await Voter.findByPk(voterId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!voter) {
            await transaction.rollback();
            return res.status(404).json({ success: false, error: 'Voter not found.' });
        }

        if (!isEligibleVoter(voter.date_of_birth)) {
            await transaction.rollback();
            return res.status(403).json({
                success: false,
                error: 'You must be at least 18 years old to vote.'
            });
        }

        if (voter.has_voted) {
            await transaction.rollback();
            return res.status(409).json({
                success: false,
                error: 'You have already cast your vote.'
            });
        }

        // Extra defense-in-depth check against votes table
        const existingVote = await Vote.findOne({
            where: { voter_id: voterId },
            attributes: ['id'],
            transaction
        });
        if (existingVote) {
            await voter.update({ has_voted: true }, { transaction });
            await transaction.commit();
            return res.status(409).json({
                success: false,
                error: 'You have already cast your vote.'
            });
        }

        const party = await Party.findByPk(party_id, { transaction });
        if (!party) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                error: 'Selected party was not found.'
            });
        }

        const election = await getCurrentElectionState(transaction);
        if (!election.effective_open) {
            await transaction.rollback();
            return res.status(403).json({
                success: false,
                error: election.status !== 'OPEN'
                    ? 'Election is currently closed.'
                    : 'Voting is currently outside the scheduled election window.'
            });
        }

        const voteHash = generateVoteHash();
        const voteRecord = await Vote.create({
            voter_id: voterId,
            party_id: party.id,
            vote_hash: voteHash
        }, { transaction });

        await voter.update({ has_voted: true }, { transaction });
        await transaction.commit();

        // Log participation only — NEVER log party_id
        await logActivity({
            actor_type: 'voter',
            actor_id: voterId,
            action: 'VOTE_CAST',
            entity_type: 'election',
            entity_id: null,
            details: 'A verified voter submitted a ballot'
        });

        res.status(201).json({
            success: true,
            message: 'Your vote has been recorded successfully.',
            data: {
                vote_hash: voteRecord.vote_hash,
                voted_at: voteRecord.voted_at || new Date().toISOString(),
                election_title: election.title
            }
        });
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                success: false,
                error: 'You have already cast your vote.'
            });
        }
        next(error);
    }
};

module.exports = {
    voterLogin,
    verifyOTP,
    resendOTP,
    getVoterProfile,
    checkVoted,
    getVoteReceipt,
    getEligibleParties,
    castVote
};
