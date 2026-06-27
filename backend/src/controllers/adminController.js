const { Admin, Party, Voter, Vote, ElectionStatus } = require('../models');
const { sequelize } = require('../config/database');
const generateToken = require('../utils/generateToken');
const bcrypt = require('bcryptjs');

// @desc    Admin login
// @route   POST /api/admin/login
// @access  Public
const adminLogin = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Find admin by email
        const admin = await Admin.findOne({
            where: { email }
        });

        if (!admin) {
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials'
            });
        }

        // Check password
        const isPasswordValid = await admin.validatePassword(password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials'
            });
        }

        // Update last login
        await admin.update({ last_login: new Date() });

        // Generate token
        const token = generateToken(admin.id, 'admin');

        res.json({
            success: true,
            data: {
                id: admin.id,
                username: admin.username,
                email: admin.email,
                role: admin.role,
                token
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get admin profile
// @route   GET /api/admin/profile
// @access  Private/Admin
const getAdminProfile = async (req, res, next) => {
    try {
        const admin = await Admin.findByPk(req.user.id, {
            attributes: { exclude: ['password_hash'] }
        });

        res.json({
            success: true,
            data: admin
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all parties
// @route   GET /api/admin/parties
// @access  Private/Admin
const getAllParties = async (req, res, next) => {
    try {
        const parties = await Party.findAll({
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

// @desc    Create new party
// @route   POST /api/admin/parties
// @access  Private/Admin
const createParty = async (req, res, next) => {
    try {
        const party = await Party.create(req.body);

        res.status(201).json({
            success: true,
            data: party,
            message: 'Party created successfully'
        });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({
                success: false,
                error: 'Party with this name already exists'
            });
        }
        next(error);
    }
};

// @desc    Update party
// @route   PUT /api/admin/parties/:id
// @access  Private/Admin
const updateParty = async (req, res, next) => {
    try {
        const { id } = req.params;
        const party = await Party.findByPk(id);

        if (!party) {
            return res.status(404).json({
                success: false,
                error: 'Party not found'
            });
        }

        await party.update(req.body);

        res.json({
            success: true,
            data: party,
            message: 'Party updated successfully'
        });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({
                success: false,
                error: 'Party with this name already exists'
            });
        }
        next(error);
    }
};

// @desc    Delete party
// @route   DELETE /api/admin/parties/:id
// @access  Private/Admin
const deleteParty = async (req, res, next) => {
    try {
        const { id } = req.params;
        const party = await Party.findByPk(id);

        if (!party) {
            return res.status(404).json({
                success: false,
                error: 'Party not found'
            });
        }

        // Check if party has votes
        const voteCount = await Vote.count({
            where: { party_id: id }
        });

        if (voteCount > 0) {
            return res.status(400).json({
                success: false,
                error: 'Cannot delete party with existing votes'
            });
        }

        await party.destroy();

        res.json({
            success: true,
            message: 'Party deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get election status
// @route   GET /api/admin/election-status
// @access  Private/Admin
const getElectionStatus = async (req, res, next) => {
    try {
        const status = await ElectionStatus.findOne({
            order: [['updated_at', 'DESC']],
            include: [{
                model: Admin,
                attributes: ['username', 'email']
            }]
        });

        res.json({
            success: true,
            data: status || { status: 'CLOSED' }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update election status
// @route   PUT /api/admin/election-status
// @access  Private/Admin
const updateElectionStatus = async (req, res, next) => {
    try {
        const { status } = req.body;

        if (!['OPEN', 'CLOSED'].includes(status)) {
            return res.status(400).json({
                success: false,
                error: 'Status must be either OPEN or CLOSED'
            });
        }

        const newStatus = await ElectionStatus.create({
            status,
            updated_by: req.user.id
        });

        res.json({
            success: true,
            data: newStatus,
            message: `Election is now ${status}`
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get election statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getElectionStats = async (req, res, next) => {
    try {
        // Total voters
        const totalVoters = await Voter.count();

        // Total votes cast
        const totalVotes = await Vote.count();

        // Voter turnout
        const voterTurnout = totalVoters > 0 
            ? ((totalVotes / totalVoters) * 100).toFixed(2) 
            : 0;

        // Votes per party
        const votesPerParty = await Vote.findAll({
            attributes: [
                'party_id',
                [sequelize.fn('COUNT', sequelize.col('party_id')), 'vote_count']
            ],
            include: [{
                model: Party,
                attributes: ['name', 'color_code']
            }],
            group: ['party_id', 'Party.id']
        });

        // Format votes per party
        const partyVotes = votesPerParty.map(vote => ({
            party_id: vote.party_id,
            party_name: vote.Party.name,
            color_code: vote.Party.color_code,
            vote_count: parseInt(vote.dataValues.vote_count),
            percentage: totalVotes > 0 
                ? ((parseInt(vote.dataValues.vote_count) / totalVotes) * 100).toFixed(2)
                : 0
        }));

        // Find leading party
        const leadingParty = partyVotes.length > 0 
            ? partyVotes.reduce((max, party) => 
                party.vote_count > max.vote_count ? party : max
              )
            : null;

        res.json({
            success: true,
            data: {
                overview: {
                    total_voters: totalVoters,
                    total_votes: totalVotes,
                    voter_turnout: voterTurnout,
                    remaining_voters: totalVoters - totalVotes
                },
                party_results: partyVotes,
                leading_party: leadingParty ? {
                    name: leadingParty.party_name,
                    votes: leadingParty.vote_count,
                    percentage: leadingParty.percentage
                } : null
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all voters (admin only)
// @route   GET /api/admin/voters
// @access  Private/Admin
const getAllVoters = async (req, res, next) => {
    try {
        const voters = await Voter.findAll({
            attributes: ['id', 'fayda_id', 'full_name', 'date_of_birth', 'has_voted', 'created_at'],
            order: [['created_at', 'DESC']]
        });

        res.json({
            success: true,
            data: voters
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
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
};